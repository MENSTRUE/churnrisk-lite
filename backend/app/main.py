from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import churn, health
from app.core.config import settings
from app.inference.engine import ChurnRiskEngine
from app.services.churn_service import ChurnService


@asynccontextmanager
async def lifespan(app: FastAPI):
    engine = ChurnRiskEngine(
        models_dir=settings.models_path,
        default_threshold=settings.churn_threshold,
    )
    engine.load()
    app.state.service = ChurnService(engine=engine, reports_dir=settings.reports_path)
    yield


app = FastAPI(
    title="ChurnRisk Lite API",
    description="Day 74/100 — Subscription Churn Probability & Outreach Priority Engine (ONNX CPU)",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(churn.router)
