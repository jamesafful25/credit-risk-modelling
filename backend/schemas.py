
from datetime import datetime

from pydantic import BaseModel, Field, ConfigDict


# --------------------------------------------------
# 1. LOAN APPLICATION INPUT SCHEMA
# --------------------------------------------------

class LoanApplication(BaseModel):

    model_config = ConfigDict(extra="forbid")

    loan_amnt: float = Field(gt=0)
    annual_inc: float = Field(ge=0)

    dti: float = Field(ge=0)
    delinq_2yrs: int = Field(ge=0)
    credit_history_months: int = Field(ge=0)
    fico_score: float = Field(ge=300, le=850)
    inq_last_6mths: int = Field(ge=0)
    open_acc: int = Field(ge=0)
    pub_rec: int = Field(ge=0)

    revol_bal: float = Field(ge=0)
    revol_util: float = Field(ge=0)
    total_acc: int = Field(ge=0)

    emp_length: str
    home_ownership: str
    verification_status: str
    purpose: str


# --------------------------------------------------
# 2. PREDICTION RESPONSE SCHEMA
# --------------------------------------------------

class PredictionResponse(BaseModel):

    application_id: int
    original_default_probability: float
    calibrated_default_probability: float
    default_probability_percentage: float
    assessment_date: datetime


# --------------------------------------------------
# 3. APPLICATION HISTORY ITEM SCHEMA
# --------------------------------------------------

class ApplicationHistoryItem(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    application_id: int

    loan_amnt: float
    annual_inc: float

    fico_score: float
    credit_history_months: int
    dti: float
    delinq_2yrs: int
    inq_last_6mths: int
    pub_rec: int

    open_acc: int
    total_acc: int
    revol_bal: float
    revol_util: float

    emp_length: str
    home_ownership: str
    verification_status: str
    purpose: str

    original_default_probability: float
    calibrated_default_probability: float
    default_probability_percentage: float

    assessment_date: datetime


# --------------------------------------------------
# 4. PAGINATED APPLICATION HISTORY RESPONSE
# --------------------------------------------------

class ApplicationHistoryResponse(BaseModel):

    items: list[ApplicationHistoryItem]

    total: int
    page: int
    page_size: int
    total_pages: int


# --------------------------------------------------
# 5. DASHBOARD STATISTICS RESPONSE
# --------------------------------------------------

class DashboardStatisticsResponse(BaseModel):

    total_applications: int

    average_default_probability: float | None

    latest_application_id: int | None

    latest_assessment_date: datetime | None


# --------------------------------------------------
# 6. APPLICATION HISTORY STATISTICS RESPONSE
# --------------------------------------------------

class ApplicationHistoryStatisticsResponse(BaseModel):

    total_applications: int

    average_default_probability: float | None

    low_risk_count: int

    moderate_risk_count: int

    high_risk_count: int
