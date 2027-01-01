from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class AnalyzeURLRequest(BaseModel):
    url: str
    translate: bool = False


class AnalyzeResponse(BaseModel):
    meeting_id: str
    status: str
    message: str


class MeetingListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: Optional[str] = None
    source_type: str
    source_value: str
    status: str
    created_at: datetime


class MeetingDetailResponse(MeetingListItem):
    current_step: Optional[str] = None
    error_message: Optional[str] = None
    transcript: Optional[str] = None
    summary: Optional[str] = None
    action_items: Optional[str] = None
    decisions: Optional[str] = None
    questions: Optional[str] = None


class AskQuestionRequest(BaseModel):
    question: str


class AskQuestionResponse(BaseModel):
    meeting_id: str
    question: str
    answer: str
