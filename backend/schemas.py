from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import date, datetime


# ── Auth ──────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    avatar_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


# ── Habits ────────────────────────────────────────────────────────────
class HabitCreate(BaseModel):
    name: str
    icon: Optional[str] = "star"
    category: Optional[str] = "General"
    target_value: Optional[float] = 1.0
    target_unit: Optional[str] = "times"
    color: Optional[str] = "primary"


class HabitUpdate(BaseModel):
    name: Optional[str] = None
    icon: Optional[str] = None
    category: Optional[str] = None
    target_value: Optional[float] = None
    target_unit: Optional[str] = None
    color: Optional[str] = None


class HabitOut(BaseModel):
    id: int
    name: str
    icon: str
    category: str
    target_value: float
    target_unit: str
    color: str
    created_at: datetime

    class Config:
        from_attributes = True


# ── Habit Logs ────────────────────────────────────────────────────────
class HabitLogCreate(BaseModel):
    date: date
    value: Optional[float] = 1.0
    completed: Optional[bool] = True


class HabitLogOut(BaseModel):
    id: int
    habit_id: int
    date: date
    value: float
    completed: bool
    logged_at: datetime

    class Config:
        from_attributes = True


class HabitWithLog(BaseModel):
    id: int
    name: str
    icon: str
    category: str
    target_value: float
    target_unit: str
    color: str
    today_log: Optional[HabitLogOut] = None
    current_streak: Optional[int] = 0

    class Config:
        from_attributes = True


# ── Tasks ─────────────────────────────────────────────────────────────
class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    priority: Optional[str] = "medium"
    duration_minutes: Optional[int] = 30
    due_date: Optional[date] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    duration_minutes: Optional[int] = None
    due_date: Optional[date] = None
    completed: Optional[bool] = None


class TaskOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    priority: str
    duration_minutes: int
    due_date: Optional[date]
    completed: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ── Screen Time ───────────────────────────────────────────────────────
class ScreenTimeCreate(BaseModel):
    date: date
    minutes: int
    app_breakdown: Optional[str] = None


class ScreenTimeOut(BaseModel):
    id: int
    date: date
    minutes: int
    app_breakdown: Optional[str]

    class Config:
        from_attributes = True


# ── Analytics ─────────────────────────────────────────────────────────
class DailySummary(BaseModel):
    date: date
    total_habits: int
    completed_habits: int
    completion_rate: float
    total_tasks: int
    completed_tasks: int
    task_completion_rate: float
    screen_time_minutes: int


class StreakData(BaseModel):
    habit_id: int
    habit_name: str
    current_streak: int
    longest_streak: int
    total_completions: int
