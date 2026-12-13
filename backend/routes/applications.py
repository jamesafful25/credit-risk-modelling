
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from backend.database.connection import get_db

from backend.services.application_service import (
    get_applications,
    get_application_history_statistics
)

from backend.schemas import (
    ApplicationHistoryResponse,
    ApplicationHistoryStatisticsResponse
)


# =====================================
# 1. CREATE APPLICATION HISTORY ROUTER
# =====================================

router = APIRouter(
    prefix="/applications",
    tags=["Application History"]
)


# =====================================
# 2. APPLICATION HISTORY STATISTICS
# =====================================

@router.get(
    "/statistics",
    response_model=ApplicationHistoryStatisticsResponse
)
def read_application_history_statistics(
    db: Session = Depends(get_db)
):
    """
    Retrieve portfolio-wide application statistics.
    """

    statistics = get_application_history_statistics(
        db=db
    )

    return statistics


# =====================================
# 3. GET APPLICATION HISTORY
# =====================================

@router.get(
    "/",
    response_model=ApplicationHistoryResponse
)
def read_applications(

    # Pagination parameters

    page: int = Query(default=1, ge=1),

    page_size: int = Query(default=10, ge=1, le=100),


    # Search parameter

    search_term: str = Query(default="", max_length=100),


    # Probability filter parameter

    probability_filter: str = Query(
        default="all",
        pattern="^(all|below20|20to40|40plus)$"
    ),

    db: Session = Depends(get_db)
):

    """
    Retrieve loan applications using server-side
    search, probability filtering and pagination.
    """

    result = get_applications(
        db=db,
        page=page,
        page_size=page_size,
        search_term=search_term,
        probability_filter=probability_filter
    )

    return result
