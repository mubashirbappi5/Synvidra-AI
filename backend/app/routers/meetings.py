import os
import shutil
from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    Form,
    Header,
    HTTPException,
    UploadFile,
)
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.models import ChatMessage, Meeting
from app.schemas import (
    AnalyzeResponse,
    AnalyzeURLRequest,
    AskQuestionRequest,
    AskQuestionResponse,
    MeetingDetailResponse,
    MeetingListItem,
)
from app.services.pipeline import process_meeting_pipeline
from core.reg_engine import ask_question, load_reg_chain

router = APIRouter(prefix="/api/v1/meetings", tags=["Meetings"])
settings = get_settings()


def get_device_id(
    x_device_id: str | None = Header(default=None, alias="X-Device-ID"),
) -> str:
    if not x_device_id or not x_device_id.strip():
        raise HTTPException(
            status_code=400,
            detail="X-Device-ID header is required for device-isolated access.",
        )
    return x_device_id.strip()[:64]


@router.post("/analyze-url", response_model=AnalyzeResponse)
def analyze_url(
    payload: AnalyzeURLRequest,
    background_tasks: BackgroundTasks,
    device_id: str = Depends(get_device_id),
    db: Session = Depends(get_db),
):
    meeting = Meeting(
        device_id=device_id,
        source_type="youtube",
        source_value=payload.url,
        status="pending",
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    background_tasks.add_task(
        process_meeting_pipeline,
        meeting.id,
        payload.url,
        payload.translate,
    )

    return AnalyzeResponse(
        meeting_id=meeting.id,
        status=meeting.status,
        message="Processing started in background.",
    )


@router.post("/analyze-file", response_model=AnalyzeResponse)
def analyze_file(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    translate: bool = Form(False),
    device_id: str = Depends(get_device_id),
    db: Session = Depends(get_db),
):
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    file_path = os.path.join(settings.UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    meeting = Meeting(
        device_id=device_id,
        source_type="upload",
        source_value=file.filename,
        status="pending",
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    background_tasks.add_task(
        process_meeting_pipeline,
        meeting.id,
        file_path,
        translate,
    )

    return AnalyzeResponse(
        meeting_id=meeting.id,
        status=meeting.status,
        message="File uploaded. Processing started in background.",
    )


@router.get("", response_model=list[MeetingListItem])
def list_meetings(
    device_id: str = Depends(get_device_id),
    db: Session = Depends(get_db),
):
    return (
        db.query(Meeting)
        .filter(Meeting.device_id == device_id)
        .order_by(Meeting.created_at.desc())
        .all()
    )


@router.get("/{meeting_id}", response_model=MeetingDetailResponse)
def get_meeting(
    meeting_id: str,
    device_id: str = Depends(get_device_id),
    db: Session = Depends(get_db),
):
    meeting = (
        db.query(Meeting)
        .filter(Meeting.id == meeting_id, Meeting.device_id == device_id)
        .first()
    )
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return meeting


@router.post("/{meeting_id}/ask", response_model=AskQuestionResponse)
def ask_meeting_question(
    meeting_id: str,
    payload: AskQuestionRequest,
    device_id: str = Depends(get_device_id),
    db: Session = Depends(get_db),
):
    meeting = (
        db.query(Meeting)
        .filter(Meeting.id == meeting_id, Meeting.device_id == device_id)
        .first()
    )
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    if meeting.status != "completed":
        raise HTTPException(status_code=400, detail="Meeting analysis is not completed yet")

    rag_chain = load_reg_chain(
        transcript=meeting.transcript or "",
        meeting_id=meeting.id,
    )
    answer = ask_question(rag_chain, payload.question)

    chat_msg = ChatMessage(
        meeting_id=meeting.id,
        question=payload.question,
        answer=answer,
    )
    db.add(chat_msg)
    db.commit()

    return AskQuestionResponse(
        meeting_id=meeting.id,
        question=payload.question,
        answer=answer,
    )


@router.delete("/{meeting_id}")
def delete_meeting(
    meeting_id: str,
    device_id: str = Depends(get_device_id),
    db: Session = Depends(get_db),
):
    meeting = (
        db.query(Meeting)
        .filter(Meeting.id == meeting_id, Meeting.device_id == device_id)
        .first()
    )
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    db.delete(meeting)
    db.commit()
    return {"message": "Meeting deleted", "meeting_id": meeting_id}
