from fastapi import APIRouter, Depends
from utils.jwt_handler import get_current_user
from utils.responses import APIResponse

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.post("/start")
async def start_analysis(current_user: dict = Depends(get_current_user)):
    return APIResponse.success(
        data={"status": "started"},
        message="Report generation started"
    )


@router.post("/stop")
async def stop_analysis(current_user: dict = Depends(get_current_user)):
    return APIResponse.success(
        data={"status": "stopped"},
        message="Realtime analysis stopped"
    )