from __future__ import annotations

from typing import Optional
from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    asset_id: Optional[str] = None
    message: str = Field(default="", max_length=2000, alias="message")
    user_message: str = Field(default="", max_length=2000)

    def get_message(self) -> str:
        return self.message or self.user_message or ""


class ChatResponse(BaseModel):
    response: str
