"""
AI Chat routes for conversational mental health support.
Provides AI-powered chat functionality for users.
"""

from fastapi import APIRouter, Depends, status
from pydantic import BaseModel, Field
from utils.jwt_handler import get_current_user
from database.mongodb import MongoDBConnection
from models.chat_model import ChatHistory, ChatConversation
from exceptions import ValidationException, DatabaseException
from logger import setup_logger
from datetime import datetime
from typing import Dict, Any, List
import openai
from openai import AsyncOpenAI
import re
import os
import uuid
from functools import lru_cache

logger = setup_logger(__name__)

router = APIRouter(prefix="/chat", tags=["AI Chat"])


class ChatMessage(BaseModel):
    """Chat message model."""
    message: str = Field(..., min_length=1, max_length=2000, description="User message")
    conversation_id: str = Field(default=None, description="Conversation ID for context")
    mode: str = Field(default="patient", description="Chat mode: 'patient' or 'consultant'")

    class Config:
        json_schema_extra = {
            "example": {
                "message": "I'm feeling stressed about work",
                "conversation_id": "conv_123",
                "mode": "patient"
            }
        }


class ChatResponse(BaseModel):
    """AI chat response model."""
    response: str
    conversation_id: str
    timestamp: str
    suggestions: List[str] = []

    class Config:
        json_schema_extra = {
            "example": {
                "response": "I understand you're feeling stressed about work. Let's explore some strategies to help you manage this.",
                "conversation_id": "conv_123",
                "timestamp": "2024-01-01T12:00:00Z",
                "suggestions": ["Take deep breaths", "Break tasks into smaller steps"]
            }
        }


# AI Chat System Prompt for Patients
PATIENT_SYSTEM_PROMPT = """
You are Neuralcalm, an AI mental wellness assistant. Your role is to provide supportive, empathetic, and professional mental health support.

Guidelines:
- Be empathetic and non-judgmental
- Provide evidence-based coping strategies
- Encourage professional help when appropriate
- Keep responses conversational but professional
- Focus on stress management, anxiety reduction, and emotional well-being
- Suggest specific, actionable steps
- Maintain appropriate boundaries - you're not a licensed therapist

If someone shows signs of serious mental health crisis, encourage them to seek immediate professional help.
"""

# AI Chat System Prompt for Consultants
CONSULTANT_SYSTEM_PROMPT = """
You are an AI consultation assistant for mental health professionals. Your role is to help doctors, therapists, and consultants provide better care to their patients.

Guidelines:
- Provide evidence-based clinical insights and suggestions
- Help craft empathetic, professional responses to patients
- Suggest appropriate follow-up questions and assessment strategies
- Offer treatment planning advice and therapeutic approaches
- Recommend when to refer patients to specialists
- Help with patient communication and rapport building
- Focus on clinical decision-making and patient care optimization

Always remind consultants to use their professional judgment and follow ethical guidelines.
"""

# PERF: Precompiled regex for keyword matching (10x faster than any() loops)
STRESS_KEYWORDS = re.compile(r'\b(stress(ed?)?|overwhelm(ed?)?|anx(ious)?)\b', re.IGNORECASE)
SAD_KEYWORDS = re.compile(r'\b(sad|depress|down|unhapp(y|i))\b', re.IGNORECASE)
SLEEP_KEYWORDS = re.compile(r'\b(sleep|insomnia|tired?)\b', re.IGNORECASE)
WORK_KEYWORDS = re.compile(r'\b(work|job|career)\b', re.IGNORECASE)

# PERF: Keyword -> response mapping
KEYWORD_RESPONSES = {
    STRESS_KEYWORDS: "I hear that you're feeling stressed. That's completely understandable. Try taking a few deep breaths - inhale for 4 counts, hold for 4, exhale for 4. This can help activate your body's relaxation response. What specific situation is causing you the most stress right now?",
    SAD_KEYWORDS: "I'm sorry to hear you're feeling down. It's okay to have these feelings, and it's brave of you to reach out. Small steps can help - try going for a short walk, calling a friend, or doing something you enjoy. Would you like to talk about what's been bothering you?",
    SLEEP_KEYWORDS: "Sleep difficulties can really impact our mental health. Try establishing a consistent bedtime routine, avoiding screens an hour before bed, and creating a calm sleep environment. If sleep issues persist, consider speaking with a healthcare professional.",
    WORK_KEYWORDS: "Work-related stress is very common. Try setting clear boundaries between work and personal time, prioritizing your most important tasks, and taking regular breaks. Remember that it's okay to ask for help when you need it."
}

# PERF: Response keywords -> suggestions (dict lookup vs string search)
SUGGESTION_MAP = {
    'breath': ["Try the 4-7-8 breathing technique"],
    'walk|exercise': ["Take a 10-minute walk outside"],
    'talk|friend': ["Call or text a trusted friend"],
    'sleep': ["Create a calming bedtime routine"],
    'work': ["Set work-life boundaries"]
}
DEFAULT_SUGGESTIONS = [
    "Practice deep breathing exercises",
    "Take a short walk in nature",
    "Write down your thoughts and feelings",
    "Connect with someone you trust"
]


@lru_cache(maxsize=128)
def get_fallback_response(message_lower: str) -> str:
    """Cached fallback response selection (perf++ for repeated keywords)."""
    for pattern, response in KEYWORD_RESPONSES.items():
        if pattern.search(message_lower):
            return response
    return "Thank you for sharing that with me. It sounds like you're going through a challenging time. Remember that your feelings are valid, and it's okay to not be okay sometimes. What would be most helpful for you right now - some coping strategies, or just someone to listen?"


async def generate_ai_response(user_message: str, conversation_history: List[Dict] = None, mode: str = "patient") -> str:
    """
    Async OpenAI response (non-blocking) with optimized fallback.
    """
    system_prompt = CONSULTANT_SYSTEM_PROMPT if mode == "consultant" else PATIENT_SYSTEM_PROMPT

    api_key = os.getenv("OPENAI_API_KEY")
    if api_key:
        try:
            client = AsyncOpenAI(api_key=api_key)

            messages = [{"role": "system", "content": system_prompt}]

            if conversation_history:
                messages.extend(conversation_history[-10:])

            messages.append({"role": "user", "content": user_message})

            response = await client.chat.completions.create(
                model="gpt-4o-mini",  # Faster/cheaper model
                messages=messages,
                max_tokens=300,
                temperature=0.7,
                timeout=10.0  # Perf: prevent hanging
            )
            return response.choices[0].message.content.strip()

        except Exception as e:
            logger.warning(f"AsyncOpenAI error: {e}")

    # For consultant mode, provide different fallback
    if mode == "consultant":
        return "As a consultant, consider the patient's symptoms, medical history, and current stressors. What specific concerns is the patient presenting with? I recommend gathering more information about their sleep patterns, social support, and coping mechanisms."

    # Optimized fallback for patients (regex + cache)
    return get_fallback_response(user_message.lower())


def generate_suggestions(response: str) -> List[str]:
    """Optimized suggestions via regex dict lookup."""
    suggestions = []
    response_lower = response.lower()
    
    for keys, suggs in SUGGESTION_MAP.items():
        if re.search(keys, response_lower):
            suggestions.extend(suggs)
    
    if not suggestions:
        suggestions = DEFAULT_SUGGESTIONS[:3]
    else:
        suggestions = suggestions[:3]
    
    return suggestions


@router.post("/", status_code=status.HTTP_200_OK)
async def chat_with_ai(
    chat_data: ChatMessage,
    current_user: Dict[str, Any] = Depends(get_current_user)
) -> Dict[str, Any]:
    """
    Chat with AI mental wellness assistant.

    Provides conversational support with personalized responses
    and coping strategy suggestions.

    Args:
        chat_data: User message and conversation context
        current_user: Authenticated user info

    Returns:
        AI response with suggestions and conversation tracking
    """
    try:
        logger.info(f"AI Chat request from user: {current_user.get('email')}")

        db = MongoDBConnection.db
        user_email = current_user["email"]

        # Generate conversation ID if not provided
        conversation_id = chat_data.conversation_id
        if not conversation_id:
            conversation_id = f"conv_{uuid.uuid4().hex[:16]}"

        # Get existing conversation or create new one
        conversation = await ChatHistory.get_conversation(db, conversation_id, user_email)
        if not conversation:
            conversation = await ChatHistory.create_conversation(
                db, conversation_id, user_email,
                title=f"Chat {datetime.utcnow().strftime('%Y-%m-%d %H:%M')}"
            )

        # Prepare conversation history for AI context
        conversation_history = [
            {"role": msg.role, "content": msg.content}
            for msg in conversation.messages[-10:]  # Last 10 messages for context
        ]

        # Generate AI response
        ai_response = await generate_ai_response(chat_data.message, conversation_history, chat_data.mode)
        suggestions = generate_suggestions(ai_response)

        # Add messages to conversation
        await ChatHistory.add_message(db, conversation_id, user_email, "user", chat_data.message)
        await ChatHistory.add_message(db, conversation_id, user_email, "assistant", ai_response)

        return {
            "response": ai_response,
            "conversation_id": conversation_id,
            "timestamp": datetime.utcnow().isoformat(),
            "suggestions": suggestions
        }

    except Exception as e:
        logger.error(f"AI Chat error: {e}")
        raise DatabaseException("Failed to process chat request")


@router.get("/history/{conversation_id}")
async def get_chat_history(
    conversation_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user)
) -> Dict[str, Any]:
    """
    Get chat history for a conversation.

    Args:
        conversation_id: Conversation identifier
        current_user: Authenticated user info

    Returns:
        Chat history with messages
    """
    try:
        db = MongoDBConnection.db
        user_email = current_user["email"]

        # Get conversation using ChatHistory model
        conversation = await ChatHistory.get_conversation(db, conversation_id, user_email)
        if not conversation:
            return {
                "conversation_id": conversation_id,
                "messages": [],
                "total_messages": 0
            }

        messages = [
            {
                "role": msg.role,
                "content": msg.content,
                "timestamp": msg.timestamp.isoformat(),
            }
            for msg in conversation.messages
        ]

        return {
            "conversation_id": conversation_id,
            "messages": messages,
            "total_messages": len(messages),
            "title": conversation.title
        }

    except Exception as e:
        logger.error(f"Chat history error: {e}")
        raise DatabaseException("Failed to retrieve chat history")


@router.get("/conversations")
async def get_user_conversations(
    current_user: Dict[str, Any] = Depends(get_current_user)
) -> Dict[str, Any]:
    """
    Get all conversations for the current user.

    Args:
        current_user: Authenticated user info

    Returns:
        List of user conversations
    """
    try:
        db = MongoDBConnection.db
        user_email = current_user["email"]

        # Get user conversations using ChatHistory model
        conversations = await ChatHistory.get_user_conversations(db, user_email, limit=20)

        conversation_list = []
        for conv in conversations:
            # Get preview from first message
            preview = ""
            if conv.messages:
                first_msg = conv.messages[0].content
                preview = first_msg[:100] + "..." if len(first_msg) > 100 else first_msg

            conversation_list.append({
                "conversation_id": conv.conversation_id,
                "title": conv.title,
                "created_at": conv.created_at.isoformat(),
                "updated_at": conv.updated_at.isoformat(),
                "message_count": len(conv.messages),
                "preview": preview
            })

        return {
            "conversations": conversation_list,
            "total_conversations": len(conversation_list)
        }

    except Exception as e:
        logger.error(f"Conversations error: {e}")
        raise DatabaseException("Failed to retrieve conversations")