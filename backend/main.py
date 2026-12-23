import os
import base64
import re
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from collections import defaultdict

try:
    from importlib import import_module

    dotenv = import_module("dotenv")
    load_dotenv = dotenv.load_dotenv
except (ImportError, AttributeError):
    def load_dotenv(path=None, **kwargs):
        """Small fallback for environments where python-dotenv is not installed."""
        if not path:
            return False
        env_path = Path(path)
        if not env_path.is_file():
            return False
        loaded = False
        for raw_line in env_path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = value
                loaded = True
        return loaded

from fastapi import FastAPI, HTTPException, Request  # type: ignore
from fastapi.responses import StreamingResponse, JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
try:
    from importlib import import_module

    StaticFiles = import_module("starlette.staticfiles").StaticFiles
except ImportError:
    StaticFiles = None

try:
    genai = import_module("google.genai")
    types = genai.types
except (ImportError, AttributeError):
    genai = None

    class _MissingPart:
        @classmethod
        def from_bytes(cls, **kwargs):
            raise HTTPException(500, "Google Gen AI package is missing")

    class _Types:
        Part = _MissingPart

    types = _Types()

try:
    from pydantic import BaseModel  # type: ignore
except ImportError:
    class BaseModel:
        """Minimal fallback for environments without Pydantic."""

        def __init__(self, **data):
            for key, value in data.items():
                setattr(self, key, value)

HERE = Path(__file__).resolve().parent
load_dotenv(HERE / ".env")

API_KEY = os.getenv("GEMINI_API_KEY")
DEFAULT_MODEL = "gemini-3.5-flash-lite"
configured_model = os.getenv("GEMINI_MODEL", DEFAULT_MODEL)
if configured_model in {"gemini-2.5-flash-lite", "gemini-3.8-flash", "gemini-3.6-flash"}:
    configured_model = DEFAULT_MODEL
MODELS = [configured_model]
LANGUAGES = {
    "en": "English",
    "ml": "Malayalam",
    "hi": "Hindi",
    "ta": "Tamil",
    "te": "Telugu",
    "kn": "Kannada",
}

client = genai.Client(api_key=API_KEY) if API_KEY else None
app = FastAPI(title="Voice Assistant API")


RATE_LIMIT_REQUESTS = int(os.getenv("RATE_LIMIT_REQUESTS", "30"))
RATE_LIMIT_WINDOW_SECONDS = int(os.getenv("RATE_LIMIT_WINDOW_SECONDS", "60"))
MAX_BODY_BYTES = int(os.getenv("MAX_BODY_BYTES", "12_000_000"))
RATE_LIMIT_STATE = defaultdict(list)


class ServerProtectionMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        content_length = request.headers.get("content-length")
        if content_length:
            try:
                if int(content_length) > MAX_BODY_BYTES:
                    return JSONResponse(
                        status_code=413,
                        content={"detail": "Request body too large"},
                    )
            except ValueError:
                pass

        if request.url.path.startswith("/api/") or request.url.path in {
            "/chat",
            "/health",
        }:
            now = time.time()
            forwarded = request.headers.get("x-forwarded-for", "")
            client_ip = forwarded.split(",", 1)[0].strip()
            client_ip = client_ip or request.client.host if request.client else "unknown"
            timestamps = [
                timestamp for timestamp in RATE_LIMIT_STATE[client_ip]
                if now - timestamp < RATE_LIMIT_WINDOW_SECONDS
            ]
            if len(timestamps) >= RATE_LIMIT_REQUESTS:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many requests. Please wait and try again."},
                    headers={"Retry-After": str(RATE_LIMIT_WINDOW_SECONDS)},
                )
            timestamps.append(now)
            RATE_LIMIT_STATE[client_ip] = timestamps

        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(self), microphone=(self), geolocation=()"
        if request.url.path.startswith("/api/") or request.url.path in {
            "/chat",
            "/health",
        }:
            response.headers["Cache-Control"] = "no-store"
        return response


app.add_middleware(ServerProtectionMiddleware)


class ChatRequest(BaseModel):
    message: str
    language: str = "en"
    image: str | None = None
    image_mime: str = "image/jpeg"
    country: str = "India"
    timezone: str = "Asia/Kolkata"


NEWS_CACHE = {}
NEWS_CACHE_SECONDS = 15 * 60


def fetch_news_titles(query, limit=5):
    cache_key = query.lower().strip()
    cached = NEWS_CACHE.get(cache_key)
    if cached and time.time() - cached[0] < NEWS_CACHE_SECONDS:
        return cached[1]

    params = urllib.parse.urlencode({
        "q": f"{query} when:1d",
        "hl": "en-IN",
        "gl": "IN",
        "ceid": "IN:en",
    })
    url = f"https://news.google.com/rss/search?{params}"
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "ABSOLUTE-AI/1.0"},
    )
    titles = []
    try:
        with urllib.request.urlopen(request, timeout=8) as response:
            root = ET.fromstring(response.read())
        for item in root.findall(".//item")[:limit]:
            title = item.findtext("title")
            source = item.findtext("source")
            if title:
                titles.append(f"{title} [{source}]" if source else title)
    except Exception as error:
        print(f"News RSS error: {error}")

    NEWS_CACHE[cache_key] = (time.time(), titles)
    return titles


def build_live_news_context(message, country):
    text = message.lower()
    wants_brief = bool(re.search(
        r"\b(news|headlines|today|happened|latest|breaking|update)\b",
        text,
    ))
    wants_market = bool(re.search(
        r"\b(stock|market|shares|sensex|nifty|nse|bse|investment|investing)\b",
        text,
    ))
    if not wants_brief and not wants_market:
        return None

    sections = []
    if wants_brief:
        headlines = fetch_news_titles(f"{country} major news", 5)
        if headlines:
            sections.append("BIGGEST RECENT HEADLINES:\n- " + "\n- ".join(headlines))
    if wants_market:
        market_titles = fetch_news_titles("India stock market Sensex Nifty", 5)
        if market_titles:
            sections.append("STOCK-MARKET REPORTS:\n- " + "\n- ".join(market_titles))
        sections.append(
            "Market guidance: give neutral market-watch ideas only, mention risks, "
            "and say this is not personal financial advice."
        )
    if not sections:
        return None
    return (
        "Use only this live public RSS headline context when answering. "
        "Summarize in at most 3 short bullets, clearly separate market updates, "
        "and do not invent numbers or claim certainty.\n\n"
        + "\n\n".join(sections)
    )


def generate(contents, config=None):
    """Try each model in turn and return the first text reply."""
    if not client:
        raise HTTPException(500, "GEMINI_API_KEY is missing from the .env file")

    error = "Empty reply"
    for model in MODELS:
        try:
            text = client.models.generate_content(
                model=model,
                contents=contents,
                config=config,
            ).text
            if text:
                return text.strip()
        except Exception as e:
            error = str(e)
            print(f"Error with {model}: {error}")
    raise HTTPException(502, f"AI service error: {error}")


def generate_stream(message, language="en", image=None, image_mime="image/jpeg",
                    country="India", timezone="Asia/Kolkata"):
    """Stream the first successful Gemini response as plain text."""
    if not client:
        raise HTTPException(500, "GEMINI_API_KEY is missing from the .env file")

    for model in MODELS:
        try:
            live_context = build_live_news_context(message, country)
            prompt = message
            if live_context:
                prompt = f"{live_context}\n\nUser request: {message}"
            contents = [prompt]
            if image:
                try:
                    image_bytes = base64.b64decode(image.split(",", 1)[-1])
                    contents.append(types.Part.from_bytes(
                        data=image_bytes,
                        mime_type=image_mime,
                    ))
                except Exception as error:
                    print(f"Image decoding error: {error}")

            for chunk in client.models.generate_content_stream(
                model=model,
                contents=contents,
                config={
                    "system_instruction": (
                        "You are 'ABSOLUTE AI', a warm and helpful personal assistant. "
                        f"Always reply in {LANGUAGES.get(language, 'English')}. "
                        "Keep the reply concise, conversational, and without markdown."
                    ),
                    "max_output_tokens": 300,
                },
            ):
                if chunk.text:
                    yield chunk.text
            return
        except Exception as error:
            print(f"Streaming error with {model}: {error}")

    yield "Sorry, something went wrong. Please try again."


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/transcribe")
async def transcribe(request: Request):
    audio = await request.body()
    if len(audio) > 8_000_000:
        raise HTTPException(413, "Audio file too large")
    mime = request.headers.get("content-type", "audio/webm").split(";")[0]
    language = request.headers.get("x-language", "en")
    if language not in LANGUAGES:
        language = "en"
    language_name = LANGUAGES.get(language, "English")
    part = types.Part.from_bytes(data=audio, mime_type=mime)
    return {
        "text": generate(
            [
                f"Transcribe the speech exactly in {language_name}. "
                "Return only the spoken words.",
                part,
            ],
            {"max_output_tokens": 100},
        )
    }


@app.post("/chat")
@app.post("/api/chat")
def chat(request: ChatRequest):
    message = request.message.strip()
    if not message:
        raise HTTPException(400, "Message cannot be empty")
    if len(message) > 1000:
        raise HTTPException(400, "Message is too long")
    if request.language not in LANGUAGES:
        request.language = "en"
    if request.image_mime not in {
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
    }:
        raise HTTPException(400, "Unsupported image type")
    if request.image and len(request.image) > 12_000_000:
        raise HTTPException(413, "Image payload too large")
    return StreamingResponse(
        generate_stream(
            request.message,
            request.language,
            request.image,
            request.image_mime,
            request.country,
            request.timezone,
        ),
        media_type="text/plain",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.delete("/api/history")
def clear_history():
    return {"ok": True}


root = HERE.parent
app.mount("/assets", StaticFiles(directory=root / "assets"))
static_dir = HERE.parent / "frontend"
app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")


if __name__ == "__main__":
    try:
        uvicorn = import_module("uvicorn")
    except ImportError:
        raise RuntimeError("uvicorn is required to run this server")
    uvicorn.run(app, host="127.0.0.1", port=8001)
