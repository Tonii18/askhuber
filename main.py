import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ingest import run_ingestion
from search import run_search

load_dotenv()

app = FastAPI(title='Askhuber API')
env_secret_key = os.getenv('SECRET_KEY')

origins = [
    "http://localhost:3000",
    "https://askhuber.vercel.app"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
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
    if not env_secret_key:
        raise HTTPException(status_code=500, detail='Server key is not configured')
            
    if secret_key != env_secret_key:
        raise HTTPException(status_code=401, detail='Invalid secret key')
    
    try:
        return run_ingestion(request.video_url, request.title)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))