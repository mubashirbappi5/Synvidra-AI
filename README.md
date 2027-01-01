# Synvidra AI

Synvidra AI is an end-to-end audio and video intelligence platform that transforms YouTube videos and uploaded meeting recordings into structured transcripts, executive summaries, action items, key decisions, open questions, and an interactive Retrieval-Augmented Generation (RAG) Q&A workspace.

![Synvidra AI Interface](docs/preview.png)

## Architecture Overview

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| Frontend | Next.js 15 (App Router), React 19, Tailwind CSS v4 | Minimal dark/light UI, real-time pipeline visualizer, RAG chat |
| Backend API | FastAPI, Uvicorn, Pydantic v2 | REST API, background task orchestration, device isolation |
| Speech-to-Text | OpenAI Whisper, YouTube Transcript API, FFmpeg, yt-dlp | Fast YouTube caption retrieval with Whisper fallback |
| LLM & RAG | Qwen2.5-0.5B-Instruct, LangChain, SentenceTransformers, ChromaDB | Summarization, insight extraction, per-meeting vector Q&A |
| Database | Neon PostgreSQL, SQLAlchemy 2.0, psycopg 3 | Persistent storage for analyses and Q&A history |

## Key Capabilities

- **Dual Input Modes**: Analyze any YouTube URL or upload local audio/video files (`MP3`, `WAV`, `MP4`, `M4A`, `WEBM`).
- **Fast YouTube Processing**: Retrieves existing YouTube captions via `youtube-transcript-api` when available and falls back to `yt-dlp` and Whisper automatically when captions are unavailable or translation is requested.
- **Single-Pass Insight Extraction**: Generates a concise title, bulleted summary, action items, key decisions, and open questions.
- **Per-Meeting RAG Q&A**: Indexes each transcript into an isolated ChromaDB collection (`meeting_<id>`) with automatic re-indexing support.
- **Anonymous Device Isolation**: Scopes meetings and Q&A history per browser/device using an `X-Device-ID` header without requiring user login.
- **Automatic Media Cleanup**: Automatically deletes temporary downloaded/uploaded video, audio, and chunk files after processing completes.
- **Real-Time Pipeline Screen**: Visualizes each processing stage (`audio`, `transcribe`, `summarize`, `extract`, `rag`) live in the UI.
- **Dual Themes**: Supports persistent Black (dark) and White (light) themes.

## Project Structure

```text
Synvidra AI/
├── backend/
│   ├── app/
│   │   ├── config.py             # Environment settings loader
│   │   ├── database.py           # SQLAlchemy engine & Neon DB session management
│   │   ├── models.py             # Meeting and ChatMessage ORM models
│   │   ├── schemas.py            # Pydantic request/response schemas
│   │   ├── routers/
│   │   │   └── meetings.py       # REST endpoints (/api/v1/meetings/*)
│   │   └── services/
│   │       └── pipeline.py       # Background processing & cleanup pipeline
│   ├── core/
│   │   ├── llm.py                # Cached Qwen2.5-0.5B-Instruct singleton & output cleaner
│   │   ├── transcriber.py        # Whisper transcription wrapper
│   │   ├── Summarize.py          # Title & map-reduce summarization chains
│   │   ├── extractor.py          # Single-pass insight extraction
│   │   ├── vector_store.py       # Per-meeting ChromaDB vector store
│   │   └── reg_engine.py         # LangChain RAG Q&A chain
│   ├── utils/
│   │   ├── audio_processor.py    # yt-dlp, FFmpeg/pydub conversion, chunking & cleanup
│   │   └── youtube_fast.py       # Fast YouTube caption fetcher
│   ├── api_main.py               # FastAPI application entry point
│   ├── main.py                   # Interactive CLI runner
│   └── requirements.txt
├── UI/
│   ├── public/logo.jpg
│   ├── src/
│   │   ├── app/                  # Next.js App Router pages & styles
│   │   ├── components/           # Sidebar, NewAnalysis, MeetingView, PipelineProgress
│   │   └── lib/api.ts            # Typed API client with X-Device-ID
│   └── package.json
└── docs/
    └── preview.png
```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Service and database configuration status |
| `POST` | `/api/v1/meetings/analyze-url` | Queue a YouTube URL for background analysis |
| `POST` | `/api/v1/meetings/analyze-file` | Upload an audio/video file for background analysis |
| `GET` | `/api/v1/meetings` | List analyses belonging to the requesting `X-Device-ID` |
| `GET` | `/api/v1/meetings/{meeting_id}` | Retrieve status, step progress, transcript, and insights |
| `POST` | `/api/v1/meetings/{meeting_id}/ask` | Ask a question grounded in the meeting transcript |
| `DELETE` | `/api/v1/meetings/{meeting_id}` | Delete a meeting and its chat history |

## Local Setup

### Prerequisites

- Python 3.12+
- Node.js 20+
- FFmpeg installed and available on `PATH`
- A Neon PostgreSQL database connection string

### 1. Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create `backend/.env`:

```env
WHISPER_MODEL=small
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST/DBNAME?sslmode=require
```

Start the FastAPI server:

```powershell
uvicorn api_main:app --host 127.0.0.1 --port 8001
```

Interactive API documentation is available at `http://127.0.0.1:8001/docs`.

### 2. Frontend

```powershell
cd UI
npm install
```

Create `UI/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8001
```

Start the Next.js development server:

```powershell
npm run dev -- --port 3000
```

Open `http://localhost:3000` in your browser.
