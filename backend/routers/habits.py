from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from datetime import date, timedelta
from database import get_db
import models, schemas
from auth import get_current_user

router = APIRouter(prefix="/habits", tags=["habits"])


def calculate_streak(habit_id: int, db: Session) -> int:
    """Calculate current consecutive day streak for a habit."""
    today = date.today()
    streak = 0
    check_date = today
    while True:
        log = db.query(models.HabitLog).filter(
            and_(
                models.HabitLog.habit_id == habit_id,
                models.HabitLog.date == check_date,
                models.HabitLog.completed == True
            )
        ).first()
        if log:
            streak += 1
            check_date -= timedelta(days=1)
        else:
            break
    return streak


@router.get("", response_model=List[schemas.HabitWithLog])
def get_habits(
    for_date: Optional[date] = None,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    target_date = for_date or date.today()
    habits = db.query(models.Habit).filter(models.Habit.user_id == current_user.id).all()
    result = []
    for habit in habits:
        today_log = db.query(models.HabitLog).filter(
            and_(
                models.HabitLog.habit_id == habit.id,
                models.HabitLog.date == target_date
            )
        ).first()
        streak = calculate_streak(habit.id, db)
        result.append(schemas.HabitWithLog(
            id=habit.id,
            name=habit.name,
            icon=habit.icon,
            category=habit.category,
            target_value=habit.target_value,
            target_unit=habit.target_unit,
            color=habit.color,
            today_log=today_log,
            current_streak=streak,
        ))
    return result


@router.post("", response_model=schemas.HabitOut, status_code=status.HTTP_201_CREATED)
def create_habit(
    habit_data: schemas.HabitCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    habit = models.Habit(**habit_data.model_dump(), user_id=current_user.id)
    db.add(habit)
    db.commit()
    db.refresh(habit)
    return habit


@router.put("/{habit_id}", response_model=schemas.HabitOut)
def update_habit(
    habit_id: int,
    habit_data: schemas.HabitUpdate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    habit = db.query(models.Habit).filter(
        and_(models.Habit.id == habit_id, models.Habit.user_id == current_user.id)
    ).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")

    for field, value in habit_data.model_dump(exclude_none=True).items():
        setattr(habit, field, value)
    db.commit()
    db.refresh(habit)
    return habit


@router.delete("/{habit_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_habit(
    habit_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    habit = db.query(models.Habit).filter(
        and_(models.Habit.id == habit_id, models.Habit.user_id == current_user.id)
    ).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    db.delete(habit)
    db.commit()


@router.get("/{habit_id}/logs", response_model=List[schemas.HabitLogOut])
def get_habit_logs(
    habit_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    habit = db.query(models.Habit).filter(
        and_(models.Habit.id == habit_id, models.Habit.user_id == current_user.id)
    ).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    return db.query(models.HabitLog).filter(models.HabitLog.habit_id == habit_id).all()


@router.post("/{habit_id}/logs", response_model=schemas.HabitLogOut)
def log_habit(
    habit_id: int,
    log_data: schemas.HabitLogCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    habit = db.query(models.Habit).filter(
        and_(models.Habit.id == habit_id, models.Habit.user_id == current_user.id)
    ).first()
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")

    # Upsert — update existing log or create new
    existing_log = db.query(models.HabitLog).filter(
        and_(models.HabitLog.habit_id == habit_id, models.HabitLog.date == log_data.date)
    ).first()

    if existing_log:
        existing_log.value = log_data.value
        existing_log.completed = log_data.completed
        db.commit()
        db.refresh(existing_log)
        return existing_log
    else:
        log = models.HabitLog(habit_id=habit_id, **log_data.model_dump())
        db.add(log)
        db.commit()
        db.refresh(log)
        return log
