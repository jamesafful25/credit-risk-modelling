
from pathlib import Path
import joblib


# Locate the saved machine-learning model

MODEL_PATH = (
    Path(__file__).resolve().parent.parent
    / "models"
    / "calibrated_credit_risk_model.joblib"
)


# Function to load the saved model package

def load_model():

    # Check whether the model file exists

    if not MODEL_PATH.is_file():
        raise FileNotFoundError(
            f"Model file not found: {MODEL_PATH}"
        )

    # Load the saved model package

    model_package = joblib.load(MODEL_PATH)

    # Check that the expected components exist

    required_keys = [
        "preprocessing_and_xgboost",
        "platt_calibrator",
        "numerical_features",
        "categorical_features",
        "feature_columns"
    ]

    missing_keys = [
        key for key in required_keys
        if key not in model_package
    ]

    if missing_keys:
        raise ValueError(
            f"Model package is missing: {missing_keys}"
        )

    # Return the loaded model package

    return model_package
