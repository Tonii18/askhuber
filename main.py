import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ingest import run_ingestion
from search import run_search

app = FastAPI(title='Askhuber API')

app.add_middleware(
    CORSMiddleware,
    allow_origins='http://localhost:3000',
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    question: str
    
class IngestRequest(BaseModel):
    video_url: str
    title: str
    
@app.post('/chat')
async def send_request(request: ChatRequest):
    try:
        return run_search(request.question)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@app.post('/ingest')
async def ingest_video(request: IngestRequest, secret_key: str = Header(None)):
    try:
        return run_ingestion(request.video_url, request.title)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))