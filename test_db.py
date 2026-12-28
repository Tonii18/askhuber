import os
from dotenv import load_dotenv
import psycopg
from pgvector.psycopg import register_vector

import numpy as np

# Load DATABASE URL from .env file

load_dotenv()

database_url = os.getenv('DATABASE_URL')

# Connect with database

with psycopg.connect(database_url) as conn:
    register_vector(conn)
    
    with conn.cursor() as cursor:
        cursor.execute('INSERT INTO podcasts (youtube_id, title) VALUES (%s, %s) RETURNING id', ('test_123', 'Example title'))
        row = cursor.fetchone()
        podcast_id = row[0]
        
        random_vector = np.random.default_rng(42).random(768)
        cursor.execute('INSERT INTO chunks (podcast_id, content, start_second, embedding) VALUES (%s, %s, %s, %s)', (podcast_id, 'Example text', 10, random_vector))
        
        cursor.execute('SELECT * FROM chunks')
        data = cursor.fetchall()
        print(data)