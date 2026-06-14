from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
import models

# Create all tables
Base.metadata.create_all(bind=engine)

from routers import auth, habits, tasks, analytics, screen_time

app = FastAPI(
    title="Flow State API",
    description="Habit tracker backend — Zenith Life Analytics Dashboard",
    version="1.0.0",
)

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(habits.router)
app.include_router(tasks.router)
app.include_router(analytics.router)
app.include_router(screen_time.router)


@app.get("/")
def root():
    return {"message": "Flow State API is running 🌊", "docs": "/docs"}
