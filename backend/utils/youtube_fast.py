import re
from typing import Optional
from youtube_transcript_api import YouTubeTranscriptApi


def extract_youtube_id(url: str) -> Optional[str]:
    patterns = [
        r"(?:v=|\/v\/|\/embed\/|youtu\.be\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})",
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    return None


def fetch_youtube_captions(url: str, translate: bool = False) -> Optional[str]:
    """Fetch existing YouTube captions in ~1s to avoid slow audio download + Whisper."""
    if translate:
        return None

    video_id = extract_youtube_id(url)
    if not video_id:
        return None

    api = YouTubeTranscriptApi()
    try:
        fetched = api.fetch(video_id, languages=["en", "en-US", "en-GB"])
        text = " ".join(s.text.strip() for s in fetched if s.text and s.text.strip())
        return text if text else None
    except Exception:
        try:
            transcript_list = api.list(video_id)
            for t in transcript_list:
                fetched = t.fetch()
                text = " ".join(s.text.strip() for s in fetched if s.text and s.text.strip())
                if text:
                    return text
        except Exception:
            return None
    return None
