# Notivue

Notivue records meetings in the browser, saves live transcripts and optional speaker labels to each user's account, and answers questions using the saved transcript and conversation history.

## Local setup

Install [Bun](https://bun.sh), Node.js 20.9 or newer, Go 1.24 or newer, and PostgreSQL. Then run these commands from the repository root.

```sh
bun install --frozen-lockfile
cp .env.example .env.local
```

Fill in the database URL, Better Auth secret, and API keys in `.env.local`. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` if you want Google sign-in. Email/password accounts work without those OAuth credentials.

```sh
bun run db:migrate
bun run dev
```

Open [localhost:3000](http://localhost:3000), create an account, and start a meeting. Microphone access requires HTTPS or localhost. In a remote environment, set `BETTER_AUTH_URL` and `CORS_ORIGIN` to the HTTPS app origin.

## Speaker labels

Set `PYANNOTE_API_KEY` to enable labels for new recordings. In a meeting, select **Add speaker labels** before recording. Notivue shows the live OpenAI transcript while you speak. After you stop, it sends a compressed copy of the recording to pyannoteAI for a second transcription with timestamped speaker labels. That job is billed separately. Labels apply within each recording and can be renamed in the meeting view.

Notivue uses the provider's private Media API and does not keep the audio in its database. It requests deletion of the temporary provider media and result after saving the speaker turns. [Provider retention](https://docs.pyannote.ai/data-retention.md) also applies. An interrupted upload or failed job leaves the live transcript available. The upload limit for speaker labels is 50 MiB per recording.

For deployments where users may close the meeting before labels are ready, configure `PYANNOTE_WEBHOOK_URL` as your public HTTPS URL ending in `/api/diarize/webhook` and set `PYANNOTE_WEBHOOK_SECRET` to the signing secret from the pyannoteAI dashboard. Without a webhook, opening the meeting checks pending jobs. If a meeting is deleted during processing without a webhook, provider data is removed on its retention schedule. The provider expires completed job results after 24 hours and uploaded audio within 48 hours.

## Meeting APIs

- `/api/transcribe` is a Go Route Handler. The browser sends short ordered PCM audio segments while recording. Go keeps one OpenAI Realtime connection per recording and commits each segment to `gpt-live-transcribe`. The meeting view updates as each segment finishes. The live model returns plain transcript text.
- `/api/internal/transcription` verifies the session and meeting owner and writes each segment to PostgreSQL once.
- `/api/diarize` starts and retrieves speaker-label jobs and saves speaker names. `/api/diarize/webhook` receives signed pyannoteAI results.
- `/api/chat` uses Gemini and the saved transcripts, speaker labels, and message history for meeting Q&A. Better Auth and tRPC handle account and meeting operations.

The Go handler calls the Node API at `http://127.0.0.1:${PORT}` (default port 3000). Set `NOTIVUE_INTERNAL_URL` when the default address does not reach the Next.js server.

## Build and deploy

```sh
bun run typecheck
go test ./...
bun run build
bun run start
```

This project uses [experimental Next.js Go Route Handlers](https://nextjs.org/docs/app/api-reference/file-conventions/route-go) with Turbopack. Use a single self-hosted Next.js instance or route all requests for each recording to the same instance to preserve its live OpenAI session. Build where Go is available and apply the database migrations before starting the new version.
