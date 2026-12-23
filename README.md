# ABSOLUTE AI - Futuristic Voice Assistant

Nexis AI is a modern, voice-activated assistant powered by Python's FastAPI and Google's Gemini 1.5 Flash AI, featuring a premium glassmorphic frontend.

## Features
- **Voice Recognition (STT)**: Speaks back to the user instantly.
- **AI Brain**: Integrated with Google Gemini for intelligent, multi-purpose responses.
- **Voice Synthesis (TTS)**: The assistant responds with a natural-sounding voice.
- **Premium UI**: Fluid animations, glassmorphism, and a futuristic visual orb.

## Setup Instructions

### 1. Backend Setup (Python)
Navigate to the `backend` folder:
```bash
cd backend
```
Install dependencies:
```bash
pip install -r requirements.txt
```
**API Key Configuration:**
1. Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/).
2. Copy `backend/.env.example` to `backend/.env` and set `GEMINI_API_KEY`.
3. Run the backend:
```bash
python main.py
```
The backend will run on `http://localhost:8000`.

### 2. Frontend Setup (HTML/JS/CSS)
Since this is a static frontend, you can simply:
1. Open `frontend/index.html` in any modern web browser (Chrome or Edge recommended for best voice support).
2. Ensure the backend is running so the AI can process your requests.

## How to Use
1. Click the **Glowing Orb** or the **Start Listening** button.
2. Grant permission to use your microphone when prompted.
3. Ask any question clearly.
4. Nexis AI will process it and respond with both text and voice feedback.
