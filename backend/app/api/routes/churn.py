from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile
from app.schemas.churn import (
    BatchScoreResponse,
    ScoreRequest,
    ScoreResponse,
    SimulateRequest,
    SimulateResponse,
)

router = APIRouter(prefix="/api/v1", tags=["churn"])


@router.get("/samples")
def get_sample_customers(request: Request):
    return request.app.state.service.get_samples()


@router.post("/score", response_model=ScoreResponse)
def score_single_customer(payload: ScoreRequest, request: Request):
    try:
        return request.app.state.service.score_customer(
            customer=payload.customer.model_dump(),
            threshold=payload.threshold,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/simulate", response_model=SimulateResponse)
def simulate_retention_offer(payload: SimulateRequest, request: Request):
    try:
        return request.app.state.service.simulate(
            current=payload.current.model_dump(),
            proposed=payload.proposed.model_dump(),
            threshold=payload.threshold,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/batch-csv", response_model=BatchScoreResponse)
async def score_batch_csv(
    request: Request,
    file: UploadFile = File(...),
    threshold: float | None = Form(default=None),
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")
    raw = await file.read()
    if len(raw) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="CSV file exceeds 5 MB limit.")
    try:
        return request.app.state.service.score_csv(raw, threshold=threshold)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
