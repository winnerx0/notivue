package route

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"mime"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"strings"
	"sync"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

const (
	model          = "gpt-live-transcribe"
	openAIEndpoint = "wss://api.openai.com/v1/realtime?intent=transcription"
	internalPath   = "/api/internal/transcription"
	maxAudioBytes  = 24_000 * 2 * 12
	minAudioBytes  = 24_000 * 2 / 10
	idleTimeout    = 30 * time.Second
	maxRecordings  = 64
)

var (
	uuidPattern    = regexp.MustCompile(`(?i)^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$`)
	recordingsMu   sync.Mutex
	recordings     = make(map[recordingKey]*recording)
	internalClient = &http.Client{
		Timeout:       10 * time.Second,
		CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
	}
)

type recordingKey struct {
	meeting   string
	recording string
}

type recording struct {
	connection     *websocket.Conn
	busy           bool
	timer          *time.Timer
	generation     uint64
	pendingSegment string
	pendingText    string
}

type internalRequest struct {
	MeetingID     string  `json:"meetingId"`
	SegmentID     string  `json:"segmentId,omitempty"`
	Transcription *string `json:"transcription,omitempty"`
}

type internalResponse struct {
	Existing      bool   `json:"existing"`
	Transcription string `json:"transcription"`
}

func POST(w http.ResponseWriter, r *http.Request) {
	key, ok := readRecordingKey(r)
	segmentID := r.URL.Query().Get("segmentId")
	if !ok || !uuidPattern.MatchString(segmentID) {
		writeError(w, http.StatusBadRequest, "Invalid meeting, recording, or segment ID")
		return
	}

	contentType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || contentType != "audio/pcm" {
		writeError(w, http.StatusUnsupportedMediaType, "Expected 24 kHz mono PCM16 audio")
		return
	}

	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxAudioBytes))
	var sizeError *http.MaxBytesError
	switch {
	case errors.As(err, &sizeError):
		writeError(w, http.StatusRequestEntityTooLarge, "Audio segment exceeds 12 seconds")
		return
	case err != nil || len(data) == 0 || len(data)%2 != 0:
		writeError(w, http.StatusBadRequest, "Invalid PCM audio segment")
		return
	}

	ctx, cancel := context.WithTimeout(r.Context(), 45*time.Second)
	defer cancel()

	payload := internalRequest{MeetingID: key.meeting, SegmentID: segmentID}
	check, status := callInternal(ctx, r, payload)
	if status != http.StatusOK {
		writeInternalError(w, status)
		return
	}
	if check.Existing {
		writeJSON(w, http.StatusOK, check)
		return
	}

	apiKey := os.Getenv("OPENAI_API_KEY")
	if apiKey == "" {
		writeError(w, http.StatusServiceUnavailable, "Transcription is not configured")
		return
	}

	active, status := acquireRecording(key)
	if status != http.StatusOK {
		writeError(w, status, "Recording is busy. Retry this audio segment.")
		return
	}
	defer releaseRecording(key, active)

	// Keep a completed result until storage succeeds so retrying a failed write
	// does not send the same segment to OpenAI again.
	if active.pendingSegment != segmentID {
		if active.connection == nil {
			active.connection, err = openSession(ctx, openAIEndpoint, apiKey)
		}
		if err == nil {
			active.pendingText, err = transcribe(ctx, active.connection, data)
		}
		if err != nil {
			active.closeConnection()
			log.Printf("realtime transcription failed: %v", err)
			writeError(w, http.StatusBadGateway, "Live transcription failed. Retry this audio segment.")
			return
		}
		active.pendingSegment = segmentID
	}

	payload.Transcription = &active.pendingText
	saved, status := callInternal(ctx, r, payload)
	if status != http.StatusOK {
		writeInternalError(w, status)
		return
	}
	writeJSON(w, http.StatusOK, saved)
}

func DELETE(w http.ResponseWriter, r *http.Request) {
	key, ok := readRecordingKey(r)
	if !ok {
		writeError(w, http.StatusBadRequest, "Invalid meeting or recording ID")
		return
	}
	if _, status := callInternal(r.Context(), r, internalRequest{MeetingID: key.meeting}); status != http.StatusOK {
		writeInternalError(w, status)
		return
	}

	recordingsMu.Lock()
	active := recordings[key]
	if active != nil && active.busy {
		recordingsMu.Unlock()
		writeError(w, http.StatusConflict, "Audio segment is still processing")
		return
	}
	if active != nil {
		if active.timer != nil {
			active.timer.Stop()
		}
		delete(recordings, key)
	}
	recordingsMu.Unlock()
	if active != nil {
		active.closeConnection()
	}
	w.WriteHeader(http.StatusNoContent)
}

func readRecordingKey(r *http.Request) (recordingKey, bool) {
	query := r.URL.Query()
	key := recordingKey{
		meeting:   query.Get("meetingId"),
		recording: strings.ToLower(query.Get("recordingId")),
	}
	return key, uuidPattern.MatchString(key.meeting) && uuidPattern.MatchString(key.recording)
}

func acquireRecording(key recordingKey) (*recording, int) {
	recordingsMu.Lock()
	defer recordingsMu.Unlock()
	active := recordings[key]
	if active == nil {
		if len(recordings) >= maxRecordings {
			return nil, http.StatusServiceUnavailable
		}
		active = &recording{}
		recordings[key] = active
	}
	if active.busy {
		return nil, http.StatusConflict
	}
	if active.timer != nil {
		active.timer.Stop()
		active.timer = nil
	}
	active.busy = true
	return active, http.StatusOK
}

func releaseRecording(key recordingKey, active *recording) {
	recordingsMu.Lock()
	defer recordingsMu.Unlock()
	active.busy = false
	active.generation++
	generation := active.generation
	active.timer = time.AfterFunc(idleTimeout, func() {
		recordingsMu.Lock()
		if recordings[key] != active || active.busy || active.generation != generation {
			recordingsMu.Unlock()
			return
		}
		delete(recordings, key)
		recordingsMu.Unlock()
		active.closeConnection()
	})
}

func (active *recording) closeConnection() {
	if active.connection != nil {
		active.connection.CloseNow()
		active.connection = nil
	}
}

func callInternal(ctx context.Context, r *http.Request, payload internalRequest) (internalResponse, int) {
	var result internalResponse
	secret := os.Getenv("BETTER_AUTH_SECRET")
	origin := os.Getenv("NOTIVUE_INTERNAL_URL")
	if origin == "" {
		port := os.Getenv("PORT")
		if port == "" {
			port = "3000"
		}
		origin = "http://127.0.0.1:" + port
	}
	endpoint, err := url.Parse(origin)
	if secret == "" || err != nil || endpoint.Host == "" || endpoint.User != nil ||
		(endpoint.Scheme != "http" && endpoint.Scheme != "https") {
		return result, http.StatusServiceUnavailable
	}
	endpoint = endpoint.JoinPath(internalPath)
	body, err := json.Marshal(payload)
	if err != nil {
		return result, http.StatusInternalServerError
	}
	request, err := http.NewRequestWithContext(ctx, http.MethodPost, endpoint.String(), bytes.NewReader(body))
	if err != nil {
		return result, http.StatusInternalServerError
	}
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("X-Notivue-Internal-Secret", secret)
	for _, cookie := range r.Header.Values("Cookie") {
		request.Header.Add("Cookie", cookie)
	}
	response, err := internalClient.Do(request)
	if err != nil {
		log.Printf("transcription storage request failed: %v", err)
		return result, http.StatusBadGateway
	}
	defer response.Body.Close()
	if response.StatusCode != http.StatusOK {
		return result, response.StatusCode
	}
	if err := json.NewDecoder(io.LimitReader(response.Body, 64*1024)).Decode(&result); err != nil {
		return result, http.StatusBadGateway
	}
	return result, http.StatusOK
}

func writeInternalError(w http.ResponseWriter, status int) {
	switch status {
	case http.StatusUnauthorized:
		writeError(w, status, "Sign in to transcribe this meeting")
	case http.StatusNotFound, http.StatusForbidden:
		writeError(w, http.StatusNotFound, "Meeting not found")
	case http.StatusServiceUnavailable:
		writeError(w, status, "Transcription is not configured")
	default:
		writeError(w, http.StatusBadGateway, "Could not access meeting transcription")
	}
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

func writeJSON(w http.ResponseWriter, status int, result any) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(result)
}

type serverEvent struct {
	Type       string `json:"type"`
	ItemID     string `json:"item_id"`
	Transcript string `json:"transcript"`
	Error      struct {
		Code string `json:"code"`
	} `json:"error"`
}

func openSession(ctx context.Context, endpoint, apiKey string) (*websocket.Conn, error) {
	connection, _, err := websocket.Dial(ctx, endpoint, &websocket.DialOptions{
		HTTPHeader: http.Header{"Authorization": {"Bearer " + apiKey}},
	})
	if err != nil {
		return nil, fmt.Errorf("connect to realtime API: %w", err)
	}
	connection.SetReadLimit(256 * 1024)
	update := json.RawMessage(fmt.Sprintf(`{
		"type": "session.update",
		"session": {
			"type": "transcription",
			"audio": {"input": {
				"format": {"type": "audio/pcm", "rate": 24000},
				"transcription": {"model": %q},
				"turn_detection": null
			}}
		}
	}`, model))
	if err := wsjson.Write(ctx, connection, update); err != nil {
		connection.CloseNow()
		return nil, fmt.Errorf("configure realtime session: %w", err)
	}
	for {
		var event serverEvent
		if err := wsjson.Read(ctx, connection, &event); err != nil {
			connection.CloseNow()
			return nil, fmt.Errorf("wait for realtime session: %w", err)
		}
		switch event.Type {
		case "session.updated":
			return connection, nil
		case "error":
			connection.CloseNow()
			return nil, fmt.Errorf("realtime session rejected: %s", event.Error.Code)
		}
	}
}

func transcribe(ctx context.Context, connection *websocket.Conn, audio []byte) (string, error) {
	if len(audio) < minAudioBytes {
		audio = append(audio, make([]byte, minAudioBytes-len(audio))...)
	}
	// Send 100 ms blocks to keep each WebSocket message small.
	for start := 0; start < len(audio); start += minAudioBytes {
		end := min(start+minAudioBytes, len(audio))
		err := wsjson.Write(ctx, connection, map[string]string{
			"type":  "input_audio_buffer.append",
			"audio": base64.StdEncoding.EncodeToString(audio[start:end]),
		})
		if err != nil {
			return "", fmt.Errorf("send realtime audio: %w", err)
		}
	}
	if err := wsjson.Write(ctx, connection, map[string]string{
		"type": "input_audio_buffer.commit",
	}); err != nil {
		return "", fmt.Errorf("commit realtime audio: %w", err)
	}

	var itemID string
	complete := make(map[string]serverEvent)
	for {
		var event serverEvent
		if err := wsjson.Read(ctx, connection, &event); err != nil {
			return "", fmt.Errorf("read realtime transcript: %w", err)
		}
		switch event.Type {
		case "error":
			return "", fmt.Errorf("realtime API error: %s", event.Error.Code)
		case "input_audio_buffer.committed":
			itemID = event.ItemID
		case "conversation.item.input_audio_transcription.completed", "conversation.item.input_audio_transcription.failed":
			complete[event.ItemID] = event
		}
		if result, found := complete[itemID]; found && itemID != "" {
			if result.Type == "conversation.item.input_audio_transcription.failed" {
				return "", fmt.Errorf("realtime transcription rejected: %s", result.Error.Code)
			}
			return strings.TrimSpace(result.Transcript), nil
		}
	}
}
