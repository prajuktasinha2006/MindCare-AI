from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import relationship

from .database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(String(64), primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    is_demo = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    moods = relationship("MoodEntry", back_populates="user", cascade="all, delete-orphan")
    journals = relationship("JournalEntry", back_populates="user", cascade="all, delete-orphan")
    chat_messages = relationship("ChatMessage", back_populates="user", cascade="all, delete-orphan")
    wellness_states = relationship("UserWellnessState", back_populates="user", cascade="all, delete-orphan")
    daily_plan = relationship("DailyPlan", back_populates="user", uselist=False, cascade="all, delete-orphan")


class MoodEntry(Base):
    __tablename__ = "mood_entries"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    mood_id = Column(String(32), nullable=False)
    intensity = Column(Integer, default=3, nullable=False)
    tags = Column(JSON, default=list, nullable=False)
    note = Column(Text, default="", nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False, index=True)

    user = relationship("User", back_populates="moods")


class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    mood_id = Column(String(32), default="", nullable=False)
    tags = Column(JSON, default=list, nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False, index=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="journals")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    sender = Column(String(16), nullable=False)  # 'user' | 'bot'
    text = Column(Text, nullable=False)
    is_demo_label = Column(Boolean, default=True, nullable=False)
    is_crisis_alert = Column(Boolean, default=False, nullable=False)
    actions = Column(JSON, default=list, nullable=False)
    suggestions = Column(JSON, default=list, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False, index=True)

    user = relationship("User", back_populates="chat_messages")


class WellnessActivity(Base):
    __tablename__ = "wellness_activities"

    id = Column(String(32), primary_key=True)
    title = Column(String(200), nullable=False)
    category = Column(String(64), nullable=False)
    duration = Column(String(32), nullable=False)
    moods = Column(JSON, default=list, nullable=False)
    description = Column(Text, nullable=False)
    action_type = Column(String(32), default="self", nullable=False)
    action_target = Column(String(120), nullable=True)
    action_label = Column(String(100), nullable=False)
    sort_order = Column(Integer, default=0, nullable=False)


class UserWellnessState(Base):
    __tablename__ = "user_wellness_states"

    id = Column(String(64), primary_key=True)
    user_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    activity_id = Column(String(32), ForeignKey("wellness_activities.id", ondelete="CASCADE"), nullable=False)
    is_completed = Column(Boolean, default=False, nullable=False)
    is_saved = Column(Boolean, default=False, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="wellness_states")


class DailyPlan(Base):
    __tablename__ = "daily_plans"

    id = Column(String(64), primary_key=True)
    user_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    mood_id = Column(String(32), default="calm", nullable=False)
    goals = Column(JSON, default=list, nullable=False)
    preferences = Column(JSON, default=list, nullable=False)
    variant_seed = Column(Integer, default=0, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="daily_plan")
    items = relationship("DailyPlanItem", back_populates="plan", cascade="all, delete-orphan", order_by="DailyPlanItem.sort_order")


class DailyPlanItem(Base):
    __tablename__ = "daily_plan_items"

    id = Column(String(64), primary_key=True)
    plan_id = Column(String(64), ForeignKey("daily_plans.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    category = Column(String(64), nullable=False)
    duration = Column(String(32), nullable=False)
    completed = Column(Boolean, default=False, nullable=False)
    is_custom = Column(Boolean, default=False, nullable=False)
    route = Column(String(120), nullable=True)
    route_label = Column(String(100), nullable=True)
    sort_order = Column(Integer, default=0, nullable=False)

    plan = relationship("DailyPlan", back_populates="items")


class CrisisHelpline(Base):
    __tablename__ = "crisis_helplines"

    id = Column(String(64), primary_key=True)
    region = Column(String(120), nullable=False)
    name = Column(String(200), nullable=False)
    contact = Column(String(200), nullable=False)
    numbers = Column(JSON, default=list, nullable=False)
    copy_value = Column(String(120), nullable=True)
    tel = Column(String(64), nullable=True)
    url = Column(String(255), nullable=True)
    description = Column(Text, nullable=False)
    is_primary_india = Column(Boolean, default=False, nullable=False)
    sort_order = Column(Integer, default=0, nullable=False)


class GameSession(Base):
    __tablename__ = "game_sessions"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    game_id = Column(String(32), nullable=False, index=True)  # 'bubble' | 'difference' | 'emoji'
    level = Column(Integer, default=1, nullable=False)
    score = Column(Integer, default=0, nullable=False)
    moves = Column(Integer, default=0, nullable=False)
    duration_seconds = Column(Integer, default=0, nullable=False)
    completed = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False, index=True)
