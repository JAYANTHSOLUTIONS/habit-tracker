from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List
from datetime import date
from database import get_db
import models, schemas
from auth import get_current_user

router = APIRouter(prefix="/screen-time", tags=["screen-time"])


@router.get("", response_model=List[schemas.ScreenTimeOut])
def get_screen_time(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.ScreenTimeLog).filter(
        models.ScreenTimeLog.user_id == current_user.id
    ).order_by(models.ScreenTimeLog.date.desc()).limit(30).all()


@router.post("", response_model=schemas.ScreenTimeOut)
def log_screen_time(
    data: schemas.ScreenTimeCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing = db.query(models.ScreenTimeLog).filter(
        and_(
            models.ScreenTimeLog.user_id == current_user.id,
            models.ScreenTimeLog.date == data.date
        )
    ).first()

    if existing:
        existing.minutes = data.minutes
        existing.app_breakdown = data.app_breakdown
        db.commit()
        db.refresh(existing)
        return existing

    log = models.ScreenTimeLog(user_id=current_user.id, **data.model_dump())
    db.add(log)
    db.commit()
    db.refresh(log)
    return log
