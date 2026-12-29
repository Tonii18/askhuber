import re
import time
from google.genai import types
from dotenv import load_dotenv
import youtube_transcript_api
from google import genai
import psycopg
import os
from pgvector.psycopg import register_vector

load_dotenv()

yt_api = youtube_transcript_api.YouTubeTranscriptApi()
client = genai.Client()
database_url = os.getenv('DATABASE_URL')

# Extract ID from YouTube video

def extract_id(url):
    match = re.search(r"(?:v=|youtu\.be/)([A-Za-z0-9_-]{11})", url)
    return match.group(1) if match else None

# Get the full transcription from YouTube video

def get_transcription(video_id):
    transcription = yt_api.fetch(video_id)
    return transcription

# Group texts with its start_second
        
def create_chuks(transcription):
    chunks = []
    current_sentence = []
    current_length = 0
    chunk_start = None
    
    for item in transcription:
        
        if chunk_start is None: 
            chunk_start = int(item.start)
            
        text = item.text
        current_sentence.append(text)
        current_length += len(text)
        
        if current_length >= 800:
            info = {'content': ' '.join(current_sentence), 'start_second': chunk_start}
            chunks.append(info)
            current_sentence = current_sentence[-2:]
            current_length = sum(len(s) for s in current_sentence)
            chunk_start = None
    
    if current_sentence:
        info = {'content': ' '.join(current_sentence), 'start_second': chunk_start}
        chunks.append(info)
        
    return chunks

# Return vectors list
    
def generate_embeddings(chunks):
    vectors = []
    texts = [c["content"] for c in chunks]
    batch_size = 100

    for i in range(0, len(texts), batch_size):
        if i > 0:
            time.sleep(61)

        batch = texts[i : i + batch_size]

        result = client.models.embed_content(
            model='gemini-embedding-001',
            contents=batch,
            config=types.EmbedContentConfig(
                output_dimensionality=768,
                task_type="RETRIEVAL_DOCUMENT"
            )
        )

        for emb in result.embeddings:
            vectors.append(emb.values)

    return vectors

# Save data in the database

def save_db(youtube_id, title, chunks, embeddings):
    with psycopg.connect(database_url) as conn:
        register_vector(conn)
        with conn.cursor() as cursor:
            cursor.execute('INSERT INTO podcasts (youtube_id, title) VALUES (%s, %s) RETURNING id', (youtube_id, title))
            row = cursor.fetchone()
            podcast_id = row[0]
            
            for chunk, emb in zip(chunks, embeddings):
                content = chunk['content']
                start_second = chunk['start_second']
                
                cursor.execute('INSERT INTO chunks (podcast_id, content, start_second, embedding) VALUES (%s, %s, %s, %s)', (podcast_id, content, start_second, emb))

def run_ingestion(video: str, title: str):
    video_id = extract_id(video)
    
    if video_id:
        transcription = get_transcription(video_id)

    chunks = create_chuks(transcription)
    embeddings = generate_embeddings(chunks)
    save_db(video_id, title, chunks, embeddings)
    


# ''' Entry point ''' #
      
if __name__ == "__main__":

    video = input('Enter a video URL: ')
    title = input('Enter the title: ')
    
    run_ingestion(video, title)