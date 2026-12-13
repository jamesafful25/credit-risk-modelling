
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

import numpy as np
import pandas as pd

from backend.model import load_model

from backend.schemas import (
    LoanApplication,
    PredictionResponse
)

from backend.database.connection import get_db

from backend.models import LoanApplication as LoanApplicationModel

from backend.routes.applications import router as applications_router
from backend.routes.dashboard import router as dashboard_router


# ==================================================
# 1. CREATE FASTAPI APPLICATION
# ==================================================

app = FastAPI(
    title="Credit Risk Prediction API",
    description=(
        "An API for predicting loan default probability, "
        "retrieving application history, and providing "
        "live dashboard statistics."
    ),
    version="1.0.0"
)


# ==================================================
# 2. REGISTER API ROUTERS
# ==================================================

# Application History API
app.include_router(applications_router)

# Dashboard Statistics API
app.include_router(dashboard_router)


# ==================================================
# 3. CONFIGURE CORS
# ==================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ==================================================
# 4. LOAD MACHINE LEARNING MODEL
# ==================================================

model_package = load_model()

model = model_package["preprocessing_and_xgboost"]

calibrator = model_package["platt_calibrator"]

feature_columns = model_package["feature_columns"]


# ==================================================
# 5. API HOME ENDPOINT
# ==================================================

@app.get("/")
def home():

    return {
        "message": "Credit Risk Prediction API is running successfully.",
        "model": "Calibrated XGBoost",
        "database": "MySQL credit_risk_db",
        "status": "Active"
    }


# ==================================================
# 6. LOAN DEFAULT PREDICTION ENDPOINT
# ==================================================

@app.post(
    "/predict",
    response_model=PredictionResponse
)
def predict_default(
    application: LoanApplication,
    db: Session = Depends(get_db)
):

    # STEP 1: Convert validated input into a dictionary

    application_data = application.model_dump()


    # STEP 2: Create a pandas DataFrame

    input_df = pd.DataFrame(
        [application_data],
        columns=feature_columns
    )


    # STEP 3: Generate original XGBoost probability

    original_pd = model.predict_proba(input_df)[:, 1]


    # STEP 4: Prepare probability for calibration

    clipped_pd = np.clip(
        original_pd,
        1e-6,
        1 - 1e-6
    )

    log_odds = np.log(
        clipped_pd / (1 - clipped_pd)
    )


    # STEP 5: Apply Platt calibration

    calibrated_pd = calibrator.predict_proba(
        log_odds.reshape(-1, 1)
    )[:, 1]


    # STEP 6: Extract prediction values

    original_probability = float(original_pd[0])

    calibrated_probability = float(calibrated_pd[0])

    probability_percentage = round(
        calibrated_probability * 100,
        2
    )


    # STEP 7: Prepare database record

    new_application = LoanApplicationModel(

        **application_data,

        original_default_probability=original_probability,

        calibrated_default_probability=calibrated_probability,

        default_probability_percentage=probability_percentage

    )


    # STEP 8: Save application to MySQL

    try:

        db.add(new_application)

        db.commit()

        db.refresh(new_application)

    except SQLAlchemyError:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=(
                "Prediction completed, but the application "
                "could not be saved."
            )
        )


    # STEP 9: Return prediction and database details

    return {

        "application_id": new_application.application_id,

        "original_default_probability": original_probability,

        "calibrated_default_probability": calibrated_probability,

        "default_probability_percentage": probability_percentage,

        "assessment_date": new_application.assessment_date

    }
