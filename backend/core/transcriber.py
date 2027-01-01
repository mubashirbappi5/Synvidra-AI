import os
import torch
import whisper

WHISPER_MODEL = os.getenv("WHISPER_MODEL", "small")

_model = None


def load_model():
    global _model
    if _model is None:
        print(f"  ⏳ Loading Whisper ({WHISPER_MODEL}) model...")
        _model = whisper.load_model(WHISPER_MODEL)
        print("  ✔ Whisper model loaded successfully")
    return _model


def transcribe_chunk(chunk_path: str, translate: bool = False) -> str:
    model = load_model()
    task = "translate" if translate else "transcribe"
    use_fp16 = torch.cuda.is_available()
    result = model.transcribe(chunk_path, task=task, fp16=use_fp16)
    return result["text"].strip()


def transcribe_all(chunks: list[str], translate: bool = False) -> str:
    parts = []
    total = len(chunks)
    for i, chunk in enumerate(chunks, start=1):
        print(f"  🎙️  Transcribing chunk {i}/{total}...")
        text = transcribe_chunk(chunk, translate=translate)
        if text:
            parts.append(text)
    return " ".join(parts)
