# Notivue

Notivue records meetings in the browser, saves live transcripts to each user's account, and answers questions using the saved transcript and conversation history.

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

## Meeting APIs

- `/api/transcribe` is a Go Route Handler. The browser sends short ordered PCM audio segments while recording. Go keeps one OpenAI Realtime connection per recording and commits each segment to `gpt-live-transcribe`. The meeting view updates as each segment finishes. The model returns plain transcript text without speaker labels.
- `/api/internal/transcription` verifies the session and meeting owner and writes each segment to PostgreSQL once.
- `/api/chat` uses Gemini and the saved transcript and message history for meeting Q&A. Better Auth and tRPC handle account and meeting operations.

The Go handler calls the Node API at `http://127.0.0.1:${PORT}` (default port 3000). Set `NOTIVUE_INTERNAL_URL` when the default address does not reach the Next.js server.

## Build and deploy

```sh
bun run typecheck
go test ./...
bun run build
bun run start
```

This project uses [experimental Next.js Go Route Handlers](https://nextjs.org/docs/app/api-reference/file-conventions/route-go) with Turbopack. Use a single self-hosted Next.js instance or route all requests for each recording to the same instance to preserve its live OpenAI session. Build where Go is available and apply the database migrations before starting the new version.
