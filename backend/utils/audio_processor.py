from pathlib import Path
import os

import yt_dlp 
from pydub import AudioSegment

BACKEND_DIR = Path(__file__).resolve().parent.parent
DOWNLOAD_DIR = str(BACKEND_DIR / "downloades")
os.makedirs(DOWNLOAD_DIR, exist_ok=True)


def download_youtube_audio(url: str) -> str:

    output_path = os.path.join(
        DOWNLOAD_DIR,
        "%(title)s.%(ext)s"
    )

    ydl_opts = {
        "format": "bestaudio/best",
        "outtmpl": output_path,
        "postprocessors": [
            {
                "key": "FFmpegExtractAudio",
                "preferredcodec": "wav",
                "preferredquality": "192",
            }
        ],
        "quiet": True,
        "noplaylist": True,
    }

    cookies_path = os.getenv("YOUTUBE_COOKIES_PATH") or str(BACKEND_DIR / "cookies.txt")
    if os.path.exists(cookies_path):
        ydl_opts["cookiefile"] = cookies_path

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=True)

        filename = ydl.prepare_filename(info)
        filename = os.path.splitext(filename)[0] + ".wav"

    return filename



# print(download_youtube_audio("https://www.youtube.com/watch?v=WYir6r13-iE"))


def convert_to_wav(input_path: str) -> str:
    """Convert any supported audio/video file to WAV format using pydub."""

    if not os.path.exists(input_path):
        raise FileNotFoundError(f"File not found: {input_path}")

    output_path = os.path.splitext(input_path)[0] + "_converted.wav"

    audio = AudioSegment.from_file(input_path)

    audio = audio.set_channels(1).set_frame_rate(16000)

    audio.export(output_path, format="wav")

    return output_path


# if __name__ == "__main__":

#     youtube_url = "https://www.youtube.com/watch?v=l30HY4wUzKA"

#     # Step 1: Download YouTube audio
#     downloaded_audio = download_youtube_audio(youtube_url)
#     print(f"Downloaded: {downloaded_audio}")

#     # Step 2: Convert audio to Whisper-compatible WAV
#     converted_audio = convert_to_wav(downloaded_audio)
#     print(f"Converted: {converted_audio}")



def chunk_audio(wav_path:str,chunk_min:int=10)->list:
    audio=AudioSegment.from_wav(wav_path)
    chunk_ms = chunk_min*60*1000
    chunks = []

    for i , start in enumerate(range(0,len(audio),chunk_ms)):
        chunk = audio[start: start+chunk_ms]
        chunk_path = f"{wav_path}_chunk_{i}.wav"
        chunk.export(chunk_path,format="wav")
        chunks.append(chunk_path)

    return chunks


# chunaking_version = chunk_audio(converted_audio)
# print(f"Cunked: {chunaking_version}")




def process_input(source: str) -> list[str]:

    if source.startswith("https://") or source.startswith("http://"):
        print("Detected YouTube URL. Downloading audio...")
        downloaded_path = download_youtube_audio(source)

    else:
        print("Detected local file.")
        downloaded_path = source

    # Both inputs go through the same conversion
    print("Converting audio to Whisper-compatible WAV...")
    wav_path = convert_to_wav(downloaded_path)

    # Split audio into chunks
    print("Chunking audio...")
    chunks = chunk_audio(wav_path)

    print(f"Audio ready - {len(chunks)} chunk(s) created")

    return chunks


def cleanup_audio_artifacts(source: str, chunks: list[str] | None = None) -> None:
    """Remove temporary downloaded/uploaded audio/video files and chunks."""
    targets: set[str] = set()

    if chunks:
        for chunk_path in chunks:
            targets.add(chunk_path)
        first_chunk = chunks[0]
        if "_chunk_" in first_chunk:
            converted_wav = first_chunk.rsplit("_chunk_", 1)[0]
            targets.add(converted_wav)
            if converted_wav.endswith("_converted.wav"):
                base_stem = converted_wav[: -len("_converted.wav")]
                targets.add(base_stem + ".wav")

    # Also remove uploaded or downloaded source file if stored inside DOWNLOAD_DIR
    if source and not source.startswith(("http://", "https://")):
        try:
            src_resolved = Path(source).resolve()
            dl_resolved = Path(DOWNLOAD_DIR).resolve()
            if src_resolved == dl_resolved or dl_resolved in src_resolved.parents:
                targets.add(str(src_resolved))
        except Exception:
            pass

    for path in targets:
        try:
            if path and os.path.isfile(path):
                os.remove(path)
        except Exception:
            pass