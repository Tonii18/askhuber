from google.genai import types
from dotenv import load_dotenv
from google import genai
import psycopg
import os
from pgvector.psycopg import register_vector

load_dotenv()

database_url = os.getenv('DATABASE_URL')
client = genai.Client()

def embed_query(question):
    result = client.models.embed_content(
        model='gemini-embedding-001',
        contents=question,
        config=types.EmbedContentConfig(output_dimensionality=768, task_type='RETRIEVAL_QUERY')
    )
        
    return result.embeddings[0].values

def search_chunks(query_vector, limit=8):
    with psycopg.connect(database_url) as conn:
        register_vector(conn)
        with conn.cursor() as cursor:
            sql = 'SELECT c.content, c.start_second, p.youtube_id, p.title, 1 - (c.embedding <=> %s::vector) AS similarity FROM chunks c JOIN podcasts p ON c.podcast_id = p.id ORDER BY c.embedding <=> %s::vector ASC LIMIT %s'
            cursor.execute(sql, (query_vector ,query_vector, limit))
            data = cursor.fetchall()
            
            keys = ('content', 'start_second', 'youtube_id', 'title', 'similarity')
            chunks_list = [dict(zip(keys, values, strict=True)) for values in data]
            
            for item in chunks_list:
                mins, secs = divmod(item['start_second'], 60)
                item['timestamp'] = f"{mins}:{secs:02d}"
                item['url'] = f"https://youtube.com/watch?v={item['youtube_id']}&t={item['start_second']}s"
    
    return chunks_list

def generate_answer(question: str, matching_chunks: list[dict]) -> str:
    
    formatted_context = "\n\n".join(
        f"--- Excerpt {i + 1} ---\n"
        f"Episode: {c['title']}\n"
        f"Minute: {c['timestamp']}\n"
        f"Link: {c['url']}\n"
        f"Text: {c['content']}"
        for i, c in enumerate(matching_chunks)
    )

    prompt = f"""
        Role: You are a factual assistant answering questions from podcast transcript excerpts.

        Strict Rules:
        1. Grounding: Answer ONLY using facts explicitly stated in the provided excerpts. Do not use outside knowledge, assumptions, or extrapolation.
        2. Missing information: If the excerpts do not contain the answer, reply briefly that it is not mentioned in the available episodes. Never invent facts or infer missing details.
        3. Citations & links: For every claim, cite the exact episode title and include a markdown timestamp link using the exact 'Enlace' and 'Minuto' provided in each fragment (e.g., [{matching_chunks[0]['title'] if matching_chunks else 'Episode'} - 11:52](URL)). Never use raw seconds.
        4. Conflicts: If two excerpts contradict each other, state both viewpoints and cite each episode separately.
        5. Language: Answer in the SAME language as the question asked by the user.

        Question: {question}

        Provided excerpts:
        {formatted_context}
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
    )

    return response.text

def run_search(question: str):
    vector = embed_query(question)
    matching_chunks = search_chunks(vector, limit=8)
    response = generate_answer(question, matching_chunks)
    
    sources = [
        {
            "title": c["title"],
            "youtube_id": c["youtube_id"],
            "start_second": c["start_second"],
            "timestamp": c["timestamp"],
            "url": c["url"],
        }
        for c in matching_chunks
    ]
    
    return {"response": response, "source": sources}

if __name__ == "__main__":
    question = '¿Cómo se rompió Tony Hawk el fémur y qué dice sobre el sueño REM y los sueños?'
    result = run_search(question)
    print(result["response"])
    print("\FUENTES:", result["source"])
