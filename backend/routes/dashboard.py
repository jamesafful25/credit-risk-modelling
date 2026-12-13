
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.database.connection import get_db

from backend.services.application_service import (
    get_dashboard_statistics
)

from backend.schemas import DashboardStatisticsResponse


# =====================================
# 1. CREATE DASHBOARD ROUTER
# =====================================

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


# =====================================
# 2. DASHBOARD STATISTICS ENDPOINT
# =====================================

@router.get(
    "/statistics",
    response_model=DashboardStatisticsResponse
)
def read_dashboard_statistics(
    db: Session = Depends(get_db)
):
    """
    Retrieve live dashboard statistics from MySQL.
    """

    statistics = get_dashboard_statistics(
        db=db
    )

    return statistics
