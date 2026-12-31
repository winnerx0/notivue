package route

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

func TestTranscribeMatchesCommittedItemAcrossTurns(t *testing.T) {
	provider := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("intent") != "transcription" || r.Header.Get("Authorization") != "Bearer test-key" {
			t.Error("missing Realtime intent or authorization")
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		socket, err := websocket.Accept(w, r, nil)
		if err != nil {
			t.Error(err)
			return
		}
		defer socket.CloseNow()
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		var update json.RawMessage
		if err := wsjson.Read(ctx, socket, &update); err != nil {
			t.Error(err)
			return
		}
		if !strings.Contains(string(update), model) || !strings.Contains(string(update), `"turn_detection":null`) {
			t.Errorf("wrong session configuration: %s", update)
		}
		send := func(event map[string]string) bool {
			if err := wsjson.Write(ctx, socket, event); err != nil {
				t.Error(err)
				return false
			}
			return true
		}
		if !send(map[string]string{"type": "session.updated"}) {
			return
		}
		for _, item := range []string{"first", "second"} {
			var appendEvent map[string]string
			var commitEvent map[string]string
			if err := wsjson.Read(ctx, socket, &appendEvent); err != nil {
				t.Error(err)
				return
			}
			if err := wsjson.Read(ctx, socket, &commitEvent); err != nil {
				t.Error(err)
				return
			}
			audio, err := base64.StdEncoding.DecodeString(appendEvent["audio"])
			if err != nil || len(audio) != minAudioBytes || audio[0] != 1 ||
				appendEvent["type"] != "input_audio_buffer.append" ||
				commitEvent["type"] != "input_audio_buffer.commit" {
				t.Error("invalid audio or commit event")
				return
			}
			if !send(map[string]string{
				"type":    "conversation.item.input_audio_transcription.completed",
				"item_id": "unrelated", "transcript": "wrong transcript",
			}) || !send(map[string]string{
				"type":    "conversation.item.input_audio_transcription.completed",
				"item_id": item, "transcript": item + " transcript",
			}) || !send(map[string]string{
				"type":    "input_audio_buffer.committed",
				"item_id": item,
			}) {
				return
			}
		}
	}))
	defer provider.Close()
	endpoint := "ws" + strings.TrimPrefix(provider.URL, "http") + "?intent=transcription"
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	socket, err := openSession(ctx, endpoint, "test-key")
	if err != nil {
		t.Fatal(err)
	}
	defer socket.CloseNow()
	for _, expected := range []string{"first transcript", "second transcript"} {
		got, err := transcribe(ctx, socket, []byte{1, 0})
		if err != nil || got != expected {
			t.Fatalf("transcribe returned (%q, %v), want %q", got, err, expected)
		}
	}
}
