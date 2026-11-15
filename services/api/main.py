from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

app = FastAPI(title='CyberShield API')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=False,
    allow_methods=['*'],
    allow_headers=['*'],
)


class User(BaseModel):
    id: int
    name: str


class Incident(BaseModel):
    id: int
    description: str


@app.get('/')
def read_root():
    return {'message': 'CyberShield API'}


@app.get('/users', response_model=List[User])
def get_users():
    return [{'id': 1, 'name': 'Admin'}]


@app.get('/incidents', response_model=List[Incident])
def get_incidents():
    return [{'id': 1, 'description': 'Sample incident'}]

