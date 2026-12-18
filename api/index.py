from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

app = FastAPI(title="CyberShield API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class User(BaseModel):
    id: int
    name: str


class Incident(BaseModel):
    id: int
    description: str


@app.get("/")
@app.get("/api")
@app.get("/api/health")
def read_root():
    return {"message": "CyberShield API", "status": "ok"}


@app.get("/users", response_model=List[User])
@app.get("/api/users", response_model=List[User])
def get_users():
    return [{"id": 1, "name": "Admin"}, {"id": 2, "name": "SOC Analyst"}]


@app.get("/incidents", response_model=List[Incident])
@app.get("/api/incidents", response_model=List[Incident])
def get_incidents():
    return [
        {"id": 1, "description": "Sample incident: anomalous login spike blocked"},
        {"id": 2, "description": "TLS certificate rotation verified across edge nodes"},
    ]
