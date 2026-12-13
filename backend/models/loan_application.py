
from sqlalchemy import (
    Column,
    BigInteger,
    Integer,
    String,
    DECIMAL,
    TIMESTAMP,
    text
)

from backend.database.connection import Base


class LoanApplication(Base):

    # MySQL table name
    __tablename__ = "loan_applications"


    # 1. Application identification

    application_id = Column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )


    # 2. Loan information

    loan_amnt = Column(DECIMAL(15, 2), nullable=False)

    annual_inc = Column(DECIMAL(15, 2), nullable=False)


    # 3. Credit history

    fico_score = Column(DECIMAL(6, 2), nullable=False)

    credit_history_months = Column(Integer, nullable=False)

    dti = Column(DECIMAL(8, 2), nullable=False)

    delinq_2yrs = Column(Integer, nullable=False)

    inq_last_6mths = Column(Integer, nullable=False)

    pub_rec = Column(Integer, nullable=False)


    # 4. Financial position

    open_acc = Column(Integer, nullable=False)

    total_acc = Column(Integer, nullable=False)

    revol_bal = Column(DECIMAL(15, 2), nullable=False)

    revol_util = Column(DECIMAL(8, 2), nullable=False)


    # 5. Employment and loan purpose

    emp_length = Column(String(30), nullable=False)

    home_ownership = Column(String(30), nullable=False)

    verification_status = Column(String(30), nullable=False)

    purpose = Column(String(50), nullable=False)


    # 6. Prediction results

    original_default_probability = Column(
        DECIMAL(12, 10),
        nullable=False
    )

    calibrated_default_probability = Column(
        DECIMAL(12, 10),
        nullable=False
    )

    default_probability_percentage = Column(
        DECIMAL(6, 2),
        nullable=False
    )


    # 7. Assessment date

    assessment_date = Column(
        TIMESTAMP,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
