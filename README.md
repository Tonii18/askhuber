# AskHuber

A Retrieval-Augmented Generation (RAG) system that lets you ask questions about Andrew Huberman's podcasts and get AI-generated answers grounded in real fragments of the YouTube video transcripts.

## How it works

![RAG System Architecture](RAG-architecture.jpeg)

**Ingestion phase** — each podcast is transcribed, split into overlapping text chunks, converted into embeddings and stored in a vector database.

**Query phase** — the user's question is embedded, the database is searched for the most similar chunks (cosine similarity), and those chunks are passed to an LLM that generates a grounded answer.

## Tech stack

- **Database:** Supabase (Postgres + `pgvector`)
- **Transcription & embeddings:** YouTube Transcript API, Google Gemini (`google-genai`)
- **Backend:** FastAPI + Uvicorn
- **Frontend:** Next.js
- **Deployment:** VPS (clouding.io), Nginx, systemd, Let's Encrypt (Certbot)

## Project structure & pipeline

| Step | Description |
|---|---|
| `extraer_id(url)` | Extracts the YouTube video ID from a URL |
| `get_transcription(video_id)` | Fetches the video transcript |
| `create_chunks(transcription)` | Splits the transcript into overlapping chunks |
| `generate_embeddigs(chunks)` | Generates embeddings for each chunk |
| `save_db(youtube_id, title, chunks, embeddings)` | Saves chunks and embeddings to Supabase |
| `embed_query(question)` | Vectorizes the user's question |
| `search_chunks(query_vector, limit=4)` | Returns the most similar chunks by vector similarity |
| `generate_answer(question, matching_chunks)` | Builds a prompt and returns the LLM's answer |

`ingest.py` currently asks for a video URL and title on the command line, then runs the chunking + embedding pipeline and saves the result to the database.

## Getting started

```bash
# 1. Create and activate a virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux/macOS

# 2. Install dependencies
pip install "psycopg[binary]" pgvector python-dotenv google-genai youtube-transcript-api fastapi uvicorn

# 3. Set up your .env (Supabase + Google AI Studio API key)

# 4. Run the API
uvicorn main:app --reload
```

The frontend lives in `/frontend` (Next.js) and runs independently once the backend is up locally.

## Deployment

The backend is deployed on a VPS behind Nginx, running as a `systemd` service (`askhuber.service`) so it stays up continuously, with Nginx reverse-proxying port 8000 and Certbot providing a free HTTPS certificate via `sslip.io`.

To deploy an update after pushing to GitHub:

```bash
ssh root@<server-ip>
cd /var/www/askhuber
git pull
systemctl restart askhuber
```

## API

Interactive API docs are available at `https://79.143.93.74.sslip.io/docs` once deployed.