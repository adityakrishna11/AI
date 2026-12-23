import os
import base64
from pathlib import Path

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
from fastapi.responses import StreamingResponse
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


class ChatRequest(BaseModel):
    message: str
    language: str = "en"
    image: str | None = None
    image_mime: str = "image/jpeg"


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


def generate_stream(message, language="en", image=None, image_mime="image/jpeg"):
    """Stream the first successful Gemini response as plain text."""
    if not client:
        raise HTTPException(500, "GEMINI_API_KEY is missing from the .env file")

    for model in MODELS:
        try:
            contents = [message]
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
    mime = request.headers.get("content-type", "audio/webm").split(";")[0]
    language = request.headers.get("x-language", "en")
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
    return StreamingResponse(
        generate_stream(
            request.message,
            request.language,
            request.image,
            request.image_mime,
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
