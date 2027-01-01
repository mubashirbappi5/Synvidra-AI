from app import database
from app.models import Meeting
from utils.audio_processor import process_input
from core.transcriber import transcribe_all
from core.Summarize import generate_title, summarize
from core.extractor import (
    extract_action_items,
    extract_decisions,
    extract_questions,
)
from core.reg_engine import build_reg_chain


def process_meeting_pipeline(meeting_id: str, source: str, translate: bool = False):
    """Run the full audio-to-insights pipeline in the background and persist to DB."""
    if database.SessionLocal is None:
        database.init_engine()

    db = database.SessionLocal()
    try:
        meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
        if not meeting:
            return

        meeting.status = "processing"
        db.commit()

        chunks = process_input(source)
        transcript = transcribe_all(chunks, translate=translate)

        meeting.transcript = transcript
        meeting.title = generate_title(transcript)
        meeting.summary = summarize(transcript)
        meeting.action_items = extract_action_items(transcript)
        meeting.decisions = extract_decisions(transcript)
        meeting.questions = extract_questions(transcript)

        # Build vector index for RAG Q&A
        build_reg_chain(transcript)

        meeting.status = "completed"
        db.commit()
    except Exception as exc:
        db.rollback()
        meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
        if meeting:
            meeting.status = "failed"
            meeting.error_message = str(exc)
            db.commit()
    finally:
        db.close()
