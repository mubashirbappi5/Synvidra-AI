import os

import yt_dlp 
from pydub import AudioSegment

DOWNLOAD_DIR = 'downloades'
os.makedirs(DOWNLOAD_DIR,exist_ok=True)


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


if __name__ == "__main__":

    youtube_url = "https://www.youtube.com/watch?v=qhNfJdgOUXo"

    # Step 1: Download YouTube audio
    downloaded_audio = download_youtube_audio(youtube_url)
    print(f"Downloaded: {downloaded_audio}")

    # Step 2: Convert audio to Whisper-compatible WAV
    converted_audio = convert_to_wav(downloaded_audio)
    print(f"Converted: {converted_audio}")

