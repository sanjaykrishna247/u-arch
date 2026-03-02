"""Chat API route – proxies requests to Ollama."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import chat_with_ollama

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(payload: ChatRequest, db: Session = Depends(get_db)):
    reply = await chat_with_ollama(db, payload.asset_id, payload.get_message())
    return ChatResponse(response=reply)
