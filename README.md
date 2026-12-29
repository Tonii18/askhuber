# AskHuber: Building a RAG System on Huberman’s Podcasts

## Introduction

AskHuber is a RAG (Retrieval-Augmented Generation) system that lets you ask questions about the content of Andrew Huberman’s podcasts and get AI-generated answers grounded in real fragments of the YouTube video transcripts.

The project is built in seven phases: environment setup, ingestion of the podcasts (transcription, chunking and embedding generation), search and answering with AI, building a REST API with FastAPI, a Next.js frontend, deploying the backend on a VPS and, finally, configuring an SSL certificate to serve the API over HTTPS.

## Phase 1: Environment setup

1. Create a Python virtual environment inside the project:

```
python -m venv venv
```

2. Activate that virtual environment:

```
venv\Scripts\activate
```

3. Install dependencies:

```
pip install "psycopg[binary]"
pip install pgvector
pip install python-dotenv
```

4. Create `test_db.py` to check that the connection to Supabase works correctly.

## Phase 2: Ingestion pipeline

5. Get an API key from Google AI Studio.
6. Install `google-genai` and `youtube-transcript-api`.
7. Function `extraer_id(url)`.
8. Get the transcription: `get_transcription(video_id)`.
9. Create the video’s chunk list: `create_chunks(transcription)`.
10. Generate embeddings: `generate_embeddigs(chunks)`.
11. Save the data to Supabase: `save_db(youtube_id, title, chunks, embeddings)`.

**Current state of the program:** the `ingest.py` script asks for a YouTube video URL on the keyboard and then its title; it generates the chunk list and saves the data to the database.

## Phase 3: Search and answer with AI

12. Create the `search.py` file.
13. Function `embed_query(question)`: vectorize the user’s question.
14. Function `search_chunks(query_vector, limit=4)`: query the database for vector similarity and return the closest-matching result. It returns the following:

```json
[
  {
    "content": "trying and it it feels like the ramps made of carpet. I can't get the speed. I can't get the timing. And then as I went through this traumatic injury, my dreams shifted to, wow, I can skate. I can do all my tricks again. >> Oh, interesting. >> Yeah. >> A little uh piece of science around the can't skate piece or when people feel like they're bolted down in a dream or they can't run away. >> Yeah. >> There's this one phase of sleep called rapid eye movement sleep where the brain is very active. The dreams associated with it tend to be very vivid. And at the same time, we are completely paralyzed. And the idea is that no one really knows why, but that it's the case that we're paralyzed to prevent us from acting out our dreams. It's also an interesting neurochemical phenomenon because during these rapid eye movement dreams, they tend to be",
    "start_second": 712,
    "youtube_id": "MOSVyWCCFnQ",
    "title": "Essentials: Harnessing Passion, Drive & Persistence for Lifelong Success | Tony Hawk",
    "similarity": 0.734369450243347
  },
  {
    "content": ">> you're saying that in your dreams before the injury, you would think about skateboarding, but you felt like there was a kind of can't do it. >> Well, when I was when I was doing it in my dream, there was always some roadblock that I just could I like, why can't I get any speed? Why can't I why can't I snap or do this trick? Um it's more in the moments where it's twilight moments where I'm kind of awake and I'm thinking about tricks that everything else falls away and I can actually focus on what kind of new moves to come up with. >> I love it. That liminal state between wakefulness and sleep is such a beautiful state that if one is open to ideas showing up there, >> Yeah. >> they almost always do. >> I I try to start trying it the next morning. >> I'd like to take a quick break to acknowledge our sponsor, AG1. Earlier",
    "start_second": 787,
    "youtube_id": "MOSVyWCCFnQ",
    "title": "Essentials: Harnessing Passion, Drive & Persistence for Lifelong Success | Tony Hawk",
    "similarity": 0.715068943956808
  },
  {
    "content": "times, one of them just works. It's not because I committed to that one, it's because of some tiny fractional adjustment that happened that I didn't even know happened and it just worked. >> Do you ever use visualization? Have you ever had um learning come to you in a dream or find that you tried, tried, tried something, went to sleep that night, next day, made it? Anything like that? >> Yes. Sometimes I'll wake up in the middle of the night and I'll write down something. >> Hm. >> Because it was like, oh, there's this trick. Oh, I think I could do that. Yeah, okay, I'm going to write it down. >> So you dream about skateboarding from time to time? >> Yeah. Well, yeah, that has shifted a bit after I got hurt, but yeah. I used to dream that I can't skate. Like, I'm trying and it it feels like the ramps made of carpet. I can't get the speed. I",
    "start_second": 675,
    "youtube_id": "MOSVyWCCFnQ",
    "title": "Essentials: Harnessing Passion, Drive & Persistence for Lifelong Success | Tony Hawk",
    "similarity": 0.703815214805719
  },
  {
    "content": "phenomenon because during these rapid eye movement dreams, they tend to be very intense, but the body can't release adrenaline. So it's almost like its own form of trauma therapy. It's like you're experiencing this intense thing in your mind, but your body can't react. And so oftentimes people uh have argued that that's why you feel like you want to move and you can't because you actually can't. Some people have woken up while still a bit paralyzed in REM. Have you ever had that happen where you wake up and >> No, but I I but actually a couple of my kids have have struggled with that a couple times. >> Yeah, REM interference it's called. It's not dangerous and usually people can jolt themselves out, but it's kind of terrifying. But >> Yeah. >> you're saying that in your dreams before the injury, you would think about",
    "start_second": 751,
    "youtube_id": "MOSVyWCCFnQ",
    "title": "Essentials: Harnessing Passion, Drive & Persistence for Lifelong Success | Tony Hawk",
    "similarity": 0.69452767483145
  }
]
```

15. Function `generate_answer(question, matching_chunks)`: builds a prompt setting a series of rules for Gemini so it answers accordingly. The user’s question and the retrieved chunks are also provided. It returns `response.text`.

## Phase 4: Building the REST API with FastAPI

16. Install FastAPI and Uvicorn:

```
pip install fastapi uvicorn
```

17. Write the necessary code in `main.py`: POST methods to send a question and to insert a new podcast.
18. Run the server with:

```
uvicorn main:app --reload
```

19. Check that the API works.

## Phase 5: Building the Frontend

20. Create a Next.js project inside the project root, in a `frontend` folder.
21. Configure `AGENTS.md`.
22. Work with Claude Code to build the graphical interface.
23. Once the frontend and the backend are finished and running locally, deploy the backend.

## Phase 6: Deploying the Backend

24. Choose a VPS provider (clouding.io, in this case).
25. VPS configuration.
26. Create an SSH key:
    1. In a terminal: `ssh-keygen -t rsa -b 4096 -C "mi_clave_clouding"`
    2. Create a directory.
    3. Create a passphrase: `12345`
    4. Open PowerShell and run: `Get-Content ~/.ssh/id_rsa.pub | Set-Clipboard`
    5. Paste the public key into Clouding.
    6. Create the server.
27. Connect via SSH: `ssh root@"public IP"` from Clouding.
28. Enter the passphrase.
29. Once inside, update the environment:

```
apt update && apt upgrade -y
```

30. Install system dependencies:

```
apt install python3-pip python3-venv git nginx -y
```

31. `mkdir -p /var/www`
32. `cd /var/www`
33. `git clone https://github.com/Tonii18/askhuber.git`
34. `cd askhuber`
35. `python3 -m venv venv`
36. `source venv/bin/activate`
37. `pip install --upgrade pip`
38. `pip install -r requirements.txt`
39. Create a `.env` file at the root: `nano /var/www/askhuber/.env`
    1. Paste in all the variables that are in the local computer’s `.env`.
    2. Press `Ctrl + O` then `Enter` to save.
    3. Press `Ctrl + X` to exit the editor.
40. Start the server (`Ctrl + C` to stop it):

```
uvicorn main:app --host 127.0.0.1 --port 8000
```

41. Create the service so it runs 24/7:
    1. `nano /etc/systemd/system/askhuber.service`
    2. File contents:

```ini
[Unit]
Description=FastAPI Backend for AskHuber
After=network.target

[Service]
User=root
WorkingDirectory=/var/www/askhuber
Environment="PATH=/var/www/askhuber/venv/bin"
ExecStart=/var/www/askhuber/venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
```

3. Save: `Ctrl + O`, `Enter`, `Ctrl + X`
4. Enable the service:

```
systemctl daemon-reload
systemctl enable askhuber
systemctl start askhuber
systemctl status askhuber
```

42. Configure Nginx:
    1. `nano /etc/nginx/sites-available/askhuber`
    2. File contents:

```nginx
server {
    listen 80;
    server_name 79.143.93.74;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

3. Enable the configuration:

```
ln -s /etc/nginx/sites-available/askhuber /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl restart nginx
```

To check that it works, go to `http://YOUR_VPS_IP/docs` from a browser.

To exit SSH, type `exit`.

**Updating the backend after a code change:** after pushing to the repository, connect via SSH and run:

```
cd /var/www/askhuber
git pull
systemctl restart askhuber
```

## Phase 7: SSL certificate / HTTPS

Now the backend needs an SSL certificate so it can serve over HTTPS:

1. Install Certbot via SSH:

```
apt install certbot python3-certbot-nginx -y
```

2. `nano /etc/nginx/sites-available/askhuber`
3. Change the `server_name` line to the IP followed by `.sslip.io` (for example, if the IP is 185.12.34.56, use `185.12.34.56.sslip.io`).
4. Save (`Ctrl + O`, `Enter`, `Ctrl + X`) and reload Nginx:

```
systemctl reload nginx
```

5. Generate the free HTTPS certificate:

```
certbot --nginx -d 79.143.93.74.sslip.io
```

6. Review CORS in `main.py` (backend): once the frontend is deployed, get the production URL and update the CORS middleware; then push to GitHub.
7. Run the 3 commands mentioned earlier (`cd`, `git pull`, `systemctl restart askhuber`) to pull the Python changes and restart the backend.

## System architecture diagram

![Diagram: How AskHuber answers a question: ingestion and similarity search (system architecture · ingestion phase and query phase)](images/chart-ef9eb98331dea4b2.png)

*The text below describes the image above and may be incomplete or inexact.*

+ Ingestion Phase
  + Transcribe Audio Text · Converts speech using ASR model.
  + Split Text Chunks · Segments transcript into overlapping windows.
  + Generate Chunk Embeddings · Encodes text segments into vectors.
+ Query Phase · Top Matching Chunks
+ Download Podcast Audio · Extracts audio track from YouTube.
+ Vector Database Store · Stores high-dimensional embeddings and metadata. 🟢
+ Receive User Question
+ Embed User Question · Transforms query into dense vector.
+ Search Nearest Vectors · Computes ANN cosine similarity distance.
+ Build LLM Prompt · Combines user query with context.
+ Generate Final Answer · Synthesizes grounded response via LLM. 🟢
+ Download Podcast Audio → Transcribe Audio Text
+ Transcribe Audio Text → Split Text Chunks
+ Split Text Chunks → Generate Chunk Embeddings
+ Generate Chunk Embeddings → Vector Database Store
+ Vector Database Store → Search Nearest Vectors: Similarity Search
+ Receive User Question → Embed User Question
+ Embed User Question → Search Nearest Vectors
+ Search Nearest Vectors → Build LLM Prompt
+ Build LLM Prompt → Generate Final Answer

The ingestion phase turns each podcast’s audio into vectors stored in the database; the query phase vectorizes the user’s question, retrieves the most similar chunks and builds the final answer with the LLM.

![RAG System Architecture](RAG-architecture.png)