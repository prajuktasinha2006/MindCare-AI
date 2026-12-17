from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field


# Auth
class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    isDemo: bool


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# Moods
class MoodCreate(BaseModel):
    moodId: str
    intensity: int = Field(default=3, ge=1, le=5)
    tags: List[str] = Field(default_factory=list)
    note: str = ""


class MoodOut(BaseModel):
    id: str
    moodId: str
    intensity: int
    tags: List[str]
    note: str
    createdAt: datetime


# Journals
class JournalCreate(BaseModel):
    title: str = ""
    moodId: str = ""
    tags: List[str] = Field(default_factory=list)
    content: str = Field(..., min_length=1)


class JournalUpdate(BaseModel):
    title: Optional[str] = None
    moodId: Optional[str] = None
    tags: Optional[List[str]] = None
    content: Optional[str] = None


class JournalOut(BaseModel):
    id: str
    title: str
    moodId: str
    tags: List[str]
    content: str
    createdAt: datetime
    updatedAt: datetime


class ReflectiveQuestionsRequest(BaseModel):
    content: str = ""
    moodId: str = ""
    tags: List[str] = Field(default_factory=list)
    consent: bool = False


class JournalSummaryRequest(BaseModel):
    consent: bool = True


# Chat
class ChatSendRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000)


class ChatAction(BaseModel):
    label: str
    route: str


class ChatMessageOut(BaseModel):
    id: str
    sender: str
    text: str
    isDemoLabel: bool = True
    isCrisisAlert: bool = False
    actions: List[ChatAction] = Field(default_factory=list)
    suggestions: List[str] = Field(default_factory=list)
    createdAt: datetime


# Daily Wellness Plan
class PlanSettingsUpdate(BaseModel):
    moodId: Optional[str] = None
    goals: Optional[List[str]] = None
    preferences: Optional[List[str]] = None
    regenerate: bool = False


class CustomPlanItemCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    duration: str = "10 min"
    category: str = "Custom"


class PlanItemOut(BaseModel):
    id: str
    title: str
    category: str
    duration: str
    completed: bool
    isCustom: bool
    route: Optional[str] = None
    routeLabel: Optional[str] = None


class DailyPlanOut(BaseModel):
    moodId: str
    goals: List[str]
    preferences: List[str]
    variantSeed: int
    items: List[PlanItemOut]


# Games
class GameSessionCreate(BaseModel):
    gameId: str = Field(..., pattern="^(bubble|difference|emoji)$")
    level: int = Field(default=1, ge=1, le=20)
    score: int = Field(default=0, ge=0, le=100000)
    moves: int = Field(default=0, ge=0, le=10000)
    durationSeconds: int = Field(default=0, ge=0, le=86400)
    completed: bool = True


class GameSessionOut(BaseModel):
    id: str
    gameId: str
    level: int
    score: int
    moves: int
    durationSeconds: int
    completed: bool
    createdAt: datetime
