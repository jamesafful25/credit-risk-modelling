
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, String

from backend.models import LoanApplication
from backend.utils.pagination import calculate_pagination


# =====================================
# 1. APPLICATION HISTORY SERVICE
# =====================================

def get_applications(
    db: Session,
    page: int,
    page_size: int,
    search_term: str = "",
    probability_filter: str = "all"
):
    """
    Retrieve loan applications with server-side
    search, probability filtering and pagination.
    """

    # STEP 1: Start with all saved applications

    query = db.query(LoanApplication)


    # STEP 2: Apply application ID search

    if search_term and search_term.strip():

        search_value = search_term.strip()

        query = query.filter(
            cast(
                LoanApplication.application_id,
                String
            ).ilike(f"%{search_value}%")
        )


    # STEP 3: Apply default probability filter

    if probability_filter == "below20":

        query = query.filter(
            LoanApplication.default_probability_percentage < 20
        )

    elif probability_filter == "20to40":

        query = query.filter(
            LoanApplication.default_probability_percentage >= 20,
            LoanApplication.default_probability_percentage < 40
        )

    elif probability_filter == "40plus":

        query = query.filter(
            LoanApplication.default_probability_percentage >= 40
        )


    # STEP 4: Count records AFTER filtering

    total_records = query.count()


    # STEP 5: Calculate pagination

    pagination = calculate_pagination(
        total_records=total_records,
        page=page,
        page_size=page_size
    )


    # STEP 6: Retrieve the requested page

    applications = (
        query
        .order_by(
            LoanApplication.application_id.desc()
        )
        .offset(pagination["offset"])
        .limit(page_size)
        .all()
    )


    # STEP 7: Return records and pagination information

    return {
        "items": applications,
        "total": pagination["total"],
        "page": pagination["page"],
        "page_size": pagination["page_size"],
        "total_pages": pagination["total_pages"]
    }


# =====================================
# 2. DASHBOARD STATISTICS SERVICE
# =====================================

def get_dashboard_statistics(
    db: Session
):
    """
    Calculate dashboard statistics from saved loan applications.
    """

    total_applications = db.query(
        LoanApplication
    ).count()

    average_probability = db.query(
        func.avg(
            LoanApplication.default_probability_percentage
        )
    ).scalar()

    latest_application = (
        db.query(LoanApplication)
        .order_by(
            LoanApplication.application_id.desc()
        )
        .first()
    )

    latest_application_id = None
    latest_assessment_date = None

    if latest_application is not None:

        latest_application_id = (
            latest_application.application_id
        )

        latest_assessment_date = (
            latest_application.assessment_date
        )

    return {
        "total_applications": total_applications,

        "average_default_probability": (
            float(average_probability)
            if average_probability is not None
            else None
        ),

        "latest_application_id": latest_application_id,

        "latest_assessment_date": latest_assessment_date
    }


# =====================================
# 3. APPLICATION HISTORY STATISTICS
# =====================================

def get_application_history_statistics(
    db: Session
):
    """
    Calculate risk statistics across ALL saved applications.
    """

    total_applications = db.query(
        LoanApplication
    ).count()

    average_probability = db.query(
        func.avg(
            LoanApplication.default_probability_percentage
        )
    ).scalar()

    low_risk_count = db.query(
        LoanApplication
    ).filter(
        LoanApplication.default_probability_percentage < 20
    ).count()

    moderate_risk_count = db.query(
        LoanApplication
    ).filter(
        LoanApplication.default_probability_percentage >= 20,
        LoanApplication.default_probability_percentage < 40
    ).count()

    high_risk_count = db.query(
        LoanApplication
    ).filter(
        LoanApplication.default_probability_percentage >= 40
    ).count()

    return {
        "total_applications": total_applications,

        "average_default_probability": (
            float(average_probability)
            if average_probability is not None
            else None
        ),

        "low_risk_count": low_risk_count,

        "moderate_risk_count": moderate_risk_count,

        "high_risk_count": high_risk_count
    }
