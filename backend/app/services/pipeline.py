from app import database
from app.models import Meeting
from utils.audio_processor import process_input, cleanup_audio_artifacts
from utils.youtube_fast import fetch_youtube_captions
from core.transcriber import transcribe_all
from core.Summarize import generate_title, summarize
from core.extractor import extract_all_insights
from core.reg_engine import build_reg_chain


def _set_step(db, meeting: Meeting, step: str, status: str = "processing"):
    meeting.status = status
    meeting.current_step = step
    db.commit()


def process_meeting_pipeline(meeting_id: str, source: str, translate: bool = False):
    """Run the full audio-to-insights pipeline in the background and persist to DB."""
    if database.SessionLocal is None:
        database.init_engine()

    db = database.SessionLocal()
    chunks: list[str] = []
    try:
        meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
        if not meeting:
            return

        transcript = None
        if source.startswith("http://") or source.startswith("https://"):
            _set_step(db, meeting, "transcribe")
            transcript = fetch_youtube_captions(source, translate=translate)

        if not transcript:
            _set_step(db, meeting, "audio")
            chunks = process_input(source)

            _set_step(db, meeting, "transcribe")
            transcript = transcribe_all(chunks, translate=translate)

        meeting.transcript = transcript
        db.commit()

        _set_step(db, meeting, "summarize")
        meeting.title = generate_title(transcript)
        meeting.summary = summarize(transcript)
        db.commit()

        _set_step(db, meeting, "extract")
        actions, decisions, questions = extract_all_insights(transcript)
        meeting.action_items = actions
        meeting.decisions = decisions
        meeting.questions = questions
        db.commit()

        _set_step(db, meeting, "rag")
        build_reg_chain(transcript, meeting_id=meeting.id)

        _set_step(db, meeting, "done", status="completed")
    except Exception as exc:
        db.rollback()
        meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
        if meeting:
            meeting.status = "failed"
            meeting.error_message = str(exc)
            db.commit()
    finally:
        cleanup_audio_artifacts(source, chunks)
        db.close()
