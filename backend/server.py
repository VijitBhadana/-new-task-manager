from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# --- Models ---

class TaskCreate(BaseModel):
    title: str
    deadline: Optional[str] = None
    duration: Optional[int] = None
    user_name: str

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    completed: Optional[bool] = None
    deadline: Optional[str] = None
    duration: Optional[int] = None

class TaskResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    completed: bool
    created_at: str
    deadline: str
    duration: int
    user_name: str

# --- Validation helpers ---

def validate_task_create(data: TaskCreate):
    if not data.title or not data.title.strip():
        raise HTTPException(status_code=400, detail="Title must not be empty")
    
    if data.duration is not None and data.duration <= 0:
        raise HTTPException(status_code=400, detail="Duration must be positive")
    
    now = datetime.now(timezone.utc)
    
    if data.deadline:
        try:
            deadline_dt = datetime.fromisoformat(data.deadline.replace('Z', '+00:00'))
            # Ensure deadline_dt is timezone-aware
            if deadline_dt.tzinfo is None:
                deadline_dt = deadline_dt.replace(tzinfo=timezone.utc)
        except (ValueError, TypeError):
            raise HTTPException(status_code=400, detail="Deadline must be a valid datetime")
        duration = data.duration if data.duration else int((deadline_dt - now).total_seconds() / 60)
        if duration < 0:
            duration = 0
    elif data.duration:
        deadline_dt = now + timedelta(minutes=data.duration)
        duration = data.duration
    else:
        raise HTTPException(status_code=400, detail="Either deadline or duration must be provided")
    
    return deadline_dt.isoformat(), max(duration, 0)

# --- Routes ---

@api_router.get("/")
async def root():
    return {"message": "Task Manager API"}

@api_router.get("/tasks", response_model=List[TaskResponse])
async def get_tasks(user_name: str = ""):
    query = {}
    if user_name:
        query["user_name"] = user_name
    tasks = await db.tasks.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return tasks

@api_router.post("/tasks", response_model=TaskResponse, status_code=201)
async def create_task(data: TaskCreate):
    deadline_str, duration = validate_task_create(data)
    now = datetime.now(timezone.utc)
    
    task = {
        "id": str(uuid.uuid4()),
        "title": data.title.strip(),
        "completed": False,
        "created_at": now.isoformat(),
        "deadline": deadline_str,
        "duration": duration,
        "user_name": data.user_name,
    }
    
    await db.tasks.insert_one(task)
    task.pop("_id", None)
    return task

@api_router.put("/tasks/{task_id}", response_model=TaskResponse)
async def update_task(task_id: str, data: TaskUpdate):
    existing = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Task not found")
    
    update_fields = {}
    
    if data.title is not None:
        if not data.title.strip():
            raise HTTPException(status_code=400, detail="Title must not be empty")
        update_fields["title"] = data.title.strip()
    
    if data.completed is not None:
        update_fields["completed"] = data.completed
    
    if data.duration is not None:
        if data.duration <= 0:
            raise HTTPException(status_code=400, detail="Duration must be positive")
        update_fields["duration"] = data.duration
    
    if data.deadline is not None:
        try:
            datetime.fromisoformat(data.deadline.replace('Z', '+00:00'))
        except (ValueError, TypeError):
            raise HTTPException(status_code=400, detail="Deadline must be a valid datetime")
        update_fields["deadline"] = data.deadline
    
    if update_fields:
        await db.tasks.update_one({"id": task_id}, {"$set": update_fields})
    
    updated = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    return updated

@api_router.delete("/tasks/{task_id}")
async def delete_task(task_id: str):
    result = await db.tasks.delete_one({"id": task_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
