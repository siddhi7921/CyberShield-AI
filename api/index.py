from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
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
    role: str = "SOC Analyst"


class Incident(BaseModel):
    id: int
    description: str
    severity: str = "Medium"
    status: str = "Open"


class IncidentCreate(BaseModel):
    description: str = Field(..., min_length=3, max_length=300)
    severity: str = Field(default="Medium")
    status: str = Field(default="Open")


_USERS: List[User] = [
    User(id=1, name="Admin", role="Security Admin"),
    User(id=2, name="SOC Analyst", role="Incident Responder"),
]

_INCIDENTS: List[Incident] = [
    Incident(
        id=1,
        description="Sample incident: anomalous login spike blocked",
        severity="High",
        status="Investigating",
    ),
    Incident(
        id=2,
        description="TLS certificate rotation verified across edge nodes",
        severity="Low",
        status="Resolved",
    ),
]


@app.get("/")
@app.get("/api")
@app.get("/api/health")
def read_root():
    return {
        "message": "CyberShield API",
        "status": "ok",
        "users_count": len(_USERS),
        "incidents_count": len(_INCIDENTS),
    }


@app.get("/users", response_model=List[User])
@app.get("/api/users", response_model=List[User])
def get_users():
    return _USERS


@app.get("/incidents", response_model=List[Incident])
@app.get("/api/incidents", response_model=List[Incident])
def get_incidents():
    return _INCIDENTS


@app.post("/incidents", response_model=Incident, status_code=201)
@app.post("/api/incidents", response_model=Incident, status_code=201)
def create_incident(payload: IncidentCreate):
    next_id = max((item.id for item in _INCIDENTS), default=0) + 1
    incident = Incident(
        id=next_id,
        description=payload.description.strip(),
        severity=payload.severity,
        status=payload.status,
    )
    _INCIDENTS.append(incident)
    return incident


@app.delete("/incidents/{incident_id}", status_code=204)
@app.delete("/api/incidents/{incident_id}", status_code=204)
def delete_incident(incident_id: int):
    for idx, item in enumerate(_INCIDENTS):
        if item.id == incident_id:
            _INCIDENTS.pop(idx)
            return
    raise HTTPException(status_code=404, detail="Incident not found")
