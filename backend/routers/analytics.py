from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import and_, func
from typing import List, Optional
from datetime import date, timedelta
from database import get_db
import models, schemas
from auth import get_current_user

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/daily-summary", response_model=schemas.DailySummary)
def get_daily_summary(
    for_date: Optional[date] = None,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    target_date = for_date or date.today()

    habits = db.query(models.Habit).filter(models.Habit.user_id == current_user.id).all()
    total_habits = len(habits)
    completed_habits = 0
    for habit in habits:
        log = db.query(models.HabitLog).filter(
            and_(
                models.HabitLog.habit_id == habit.id,
                models.HabitLog.date == target_date,
                models.HabitLog.completed == True
            )
        ).first()
        if log:
            completed_habits += 1

    tasks = db.query(models.Task).filter(
        and_(
            models.Task.user_id == current_user.id,
            models.Task.due_date == target_date
        )
    ).all()
    total_tasks = len(tasks)
    completed_tasks = sum(1 for t in tasks if t.completed)

    screen_log = db.query(models.ScreenTimeLog).filter(
        and_(
            models.ScreenTimeLog.user_id == current_user.id,
            models.ScreenTimeLog.date == target_date
        )
    ).first()

    return schemas.DailySummary(
        date=target_date,
        total_habits=total_habits,
        completed_habits=completed_habits,
        completion_rate=round(completed_habits / total_habits * 100, 1) if total_habits > 0 else 0.0,
        total_tasks=total_tasks,
        completed_tasks=completed_tasks,
        task_completion_rate=round(completed_tasks / total_tasks * 100, 1) if total_tasks > 0 else 0.0,
        screen_time_minutes=screen_log.minutes if screen_log else 0,
    )


@router.get("/streaks", response_model=List[schemas.StreakData])
def get_streaks(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    habits = db.query(models.Habit).filter(models.Habit.user_id == current_user.id).all()
    result = []

    for habit in habits:
        logs = db.query(models.HabitLog).filter(
            and_(models.HabitLog.habit_id == habit.id, models.HabitLog.completed == True)
        ).order_by(models.HabitLog.date.desc()).all()

        total_completions = len(logs)

        # Current streak
        current_streak = 0
        check_date = date.today()
        log_dates = {log.date for log in logs}
        while check_date in log_dates:
            current_streak += 1
            check_date -= timedelta(days=1)

        # Longest streak
        longest_streak = 0
        streak = 0
        sorted_dates = sorted(log_dates)
        for i, d in enumerate(sorted_dates):
            if i == 0 or (d - sorted_dates[i - 1]).days == 1:
                streak += 1
                longest_streak = max(longest_streak, streak)
            else:
                streak = 1

        result.append(schemas.StreakData(
            habit_id=habit.id,
            habit_name=habit.name,
            current_streak=current_streak,
            longest_streak=longest_streak,
            total_completions=total_completions,
        ))

    return result


@router.get("/wellbeing")
def get_wellbeing(
    days: int = 7,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    today = date.today()
    result = []
    for i in range(days - 1, -1, -1):
        day = today - timedelta(days=i)
        log = db.query(models.ScreenTimeLog).filter(
            and_(
                models.ScreenTimeLog.user_id == current_user.id,
                models.ScreenTimeLog.date == day
            )
        ).first()
        habits = db.query(models.Habit).filter(models.Habit.user_id == current_user.id).all()
        completed = sum(
            1 for h in habits if db.query(models.HabitLog).filter(
                and_(models.HabitLog.habit_id == h.id, models.HabitLog.date == day, models.HabitLog.completed == True)
            ).first()
        )
        result.append({
            "date": str(day),
            "day_label": day.strftime("%a"),
            "screen_time_minutes": log.minutes if log else 0,
            "habits_completed": completed,
        })
    return result


@router.get("/heatmap")
def get_heatmap(
    habit_id: Optional[int] = None,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Return last 90 days of completion data for heatmap rendering."""
    today = date.today()
    start = today - timedelta(days=89)
    habits = db.query(models.Habit).filter(models.Habit.user_id == current_user.id).all()
    if habit_id:
        habits = [h for h in habits if h.id == habit_id]

    days = []
    for i in range(90):
        day = start + timedelta(days=i)
        count = 0
        for h in habits:
            log = db.query(models.HabitLog).filter(
                and_(models.HabitLog.habit_id == h.id, models.HabitLog.date == day, models.HabitLog.completed == True)
            ).first()
            if log:
                count += 1
        days.append({"date": str(day), "count": count, "max": len(habits)})
    return days
