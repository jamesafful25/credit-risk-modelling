# CrediScope – Credit Risk Modelling and Loan Default Prediction

## 1. Project Overview

CrediScope is an intelligent credit risk assessment platform that uses machine learning to estimate the probability of loan default.

The application combines a calibrated XGBoost classification model with a React frontend, FastAPI backend and MySQL database to support loan assessment, application tracking, risk analytics and model performance monitoring.

The project demonstrates an end-to-end machine learning workflow, from data preparation and model development to API integration and application deployment preparation.

## 2. Business Problem

Financial institutions need reliable methods for evaluating borrower credit risk and identifying applicants who may default on their loans.

Traditional credit assessment processes can be time-consuming and may not fully capture complex relationships between borrower characteristics and repayment outcomes.

CrediScope addresses this challenge by developing a predictive model that estimates default probabilities using historical LendingClub loan data.

The system provides a platform for evaluating applications, analysing predicted risks and monitoring model performance.

## 3. Dataset

**Source:** LendingClub Accepted Loans Dataset (2007–2018).

The modelling exercise uses mature loan records to ensure that repayment outcomes have had sufficient time to become observable.

Key dataset characteristics:

- 776,277 mature loan records.
- Default rate of approximately 15.15%.
- Historical loan issue dates from June 2007 to March 2016.
- 16 final predictive variables.
- 12 numerical and 4 categorical predictors.

The dataset was obtained from Kaggle.

Dataset source: https://www.kaggle.com/datasets

## 4. Data Preparation and Feature Engineering

The data preparation process included:

- Filtering for mature loans.
- Defining the loan default target variable.
- Handling missing values.
- Preparing numerical and categorical variables.
- Selecting relevant predictive features.
- Preserving chronological ordering during model development.
- Preparing consistent preprocessing for model inference.

Missing-value treatment included median imputation for selected numerical variables and appropriate handling of missing categorical information.

The final modelling dataset contained 16 predictive features.

## 5. Machine Learning Methodology

Three classification approaches were evaluated:

1. Logistic Regression – baseline classification model.
2. Random Forest – ensemble learning model.
3. XGBoost – gradient boosting classification model.

The XGBoost model was tuned using cross-validation.

Selected hyperparameters:

- Learning rate: 0.03
- Maximum depth: 4
- Minimum child weight: 5
- Number of estimators: 300
- Subsample: 0.8
- Column sampling by tree: 0.8

A chronological validation and testing strategy was used to reduce information leakage from future observations into earlier training periods.

## 6. Model Performance

The tuned XGBoost model achieved the strongest test-set discrimination among the evaluated models.

| Model | Test ROC-AUC |
|---|---:|
| Logistic Regression | 0.6297 |
| Random Forest |  |
| Tuned XGBoost | 0.6646 |

Additional XGBoost test performance:

- PR-AUC: 0.2662
- Log loss: 0.4118 after calibration
- Brier score: 0.1255 after calibration

The tuned XGBoost model achieved a validation cross-validation ROC-AUC of approximately 0.6679.

## 7. Probability Calibration

The project incorporates Platt scaling to improve the reliability of predicted default probabilities.

The calibration process transforms the original XGBoost probabilities using a logistic calibration model.

This helps align predicted probabilities more closely with observed default frequencies.

Test-set calibration results:

| Metric | Before calibration | After calibration |
|---|---:|---:|
| Mean predicted default probability | 17.15% | 16.80% |
| Brier score | 0.125663 | 0.125539 |
| Log loss | 0.412181 | 0.411822 |

The calibrated model is integrated into the FastAPI prediction service.

## 8. Model Explainability

SHAP (SHapley Additive exPlanations) was used to investigate the contribution of individual features to model predictions.

The leading features by mean absolute SHAP value included:

- FICO score
- Annual income
- Loan amount

SHAP analysis supports model interpretation by helping users understand which variables influence predicted credit risk.

## 9. Application Features

CrediScope provides the following functionality:

### Overview Dashboard
- Total applications assessed.
- Average default probability.
- Latest assessment information.
- Model status and summary statistics.

### Loan Assessment
- Borrower information input.
- Machine learning prediction.
- Calibrated default probability.
- Assessment summary.

### Application History
- Saved loan applications.
- Historical assessment records.
- Application search and review.

### Risk Analytics
- Default probability analysis.
- Risk classification summaries.
- Monthly risk category trends.
- Portfolio-level risk insights.

### Model Performance
- Model comparison.
- Validation and testing metrics.
- Model methodology.
- Feature importance and explainability.

## Application Screenshots

## Application Screenshots

### 1. Overview Dashboard
![Overview Dashboard](documentation/overview-dashboard1.png)

### 2. Loan Assessment
![Loan Assessment](documentation/loan-assessment1.png)

### 3. Application History
![Application History](documentation/application-history1.png)

### 4. Model Performance
![Model Performance](documentation/model-performance1.png)

### 5. Risk Analytics
![Risk Analytics](documentation/risk-analytics.png)

## 10. Technology Stack

| Component | Technology |
|---|---|
| Programming language | Python |
| Data processing | Pandas, NumPy |
| Machine learning | Scikit-learn, XGBoost |
| Model explainability | SHAP |
| Model persistence | Joblib |
| Backend | FastAPI |
| Database | MySQL |
| ORM | SQLAlchemy |
| Database migrations | Alembic |
| Frontend | React |
| Frontend tooling | Vite |
| Styling | CSS |

## 11. Project Structure

```text
credit-risk-modelling/
│
├── alembic/
├── alembic.ini
│
├── backend/
│   ├── database/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── main.py
│   ├── model.py
│   └── schemas.py
│
├── documentation/
├── frontend/
├── models/
├── notebooks/
│
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## 12. Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- MySQL Server
- Git

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd credit-risk-modelling
```

### Step 2: Create and activate a virtual environment

```bash
python -m venv .venv
```

Windows Git Bash:

```bash
source .venv/Scripts/activate
```

### Step 3: Install Python dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Configure environment variables

Create a `.env` file in the project root using `.env.example` as a template.

Configure the MySQL connection details:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_NAME=credit_risk_db
```

Create the MySQL database before starting the application.

### Step 5: Start the FastAPI backend

From the project root:

```bash
python -m uvicorn backend.main:app --reload
```

Backend address:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### Step 6: Start the React frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend development server is expected at:

http://localhost:5173

## 13. API Overview

The backend provides REST API functionality for:

- Loan default prediction.
- Application history.
- Dashboard statistics.

The main prediction endpoint is:

`POST /predict`

Interactive API documentation is available through FastAPI Swagger UI at `/docs`.

## 14. Important Project Considerations

CrediScope is a machine learning portfolio and demonstration project.

The underlying LendingClub dataset represents a historical US lending environment. Its predictions should not be treated as validated credit decisions for Ghanaian borrowers or other lending populations.

Before any real-world deployment, additional work would be required, including:

- Independent validation on representative lending data.
- Fairness and bias assessment.
- Model risk management.
- Security and access control.
- Data privacy and regulatory compliance.
- Production monitoring and model drift assessment.

## 15. Project Objectives and Learning Outcomes

This project demonstrates practical experience in:

- End-to-end machine learning development.
- Predictive modelling and feature engineering.
- Hyperparameter tuning.
- Imbalanced classification evaluation.
- Probability calibration.
- Explainable artificial intelligence.
- REST API development.
- Relational database integration.
- Full-stack application development.
- Machine learning model integration.

---
## Author

**James Afful**

**Full-Stack Developer | DevOps & Cloud Engineer | AI Automation Engineer | Data Scientist & Analytics | Economist & Financial Analyst**

I am a multidisciplinary technology and finance professional with experience building full-stack web applications, designing cloud infrastructure, automating business processes, developing data-driven solutions and applying economic and financial analytics to real-world problems.

I designed and developed CrediScope, an intelligent credit risk assessment and default prediction application, including its React frontend, Python/FastAPI backend, MySQL database architecture, machine learning credit default prediction model, loan application assessment and monitoring functionality, model performance evaluation, credit risk analytics, application history management, and interactive reporting dashboard.

### Core Technical Expertise

- **Frontend Development:** React.js, Vite, JavaScript, Tailwind CSS, HTML5, CSS3, Recharts
- **Backend Development:** Node.js, Express.js, Python, REST APIs, Sequelize
- **Cloud Engineering:** AWS, Azure, Amazon ECS, ECR, RDS, S3, CloudFront, IAM
- **DevOps & Infrastructure:** Terraform, Docker, Kubernetes, GitHub Actions, CI/CD, Infrastructure as Code
- **AI Automation Engineering:** Python-based AI automation, OpenAI API integration, workflow automation, n8n
- **Data Science & Analytics:** Python, SQL, Power BI, Predictive Analytics, Statistical Modelling, Data Visualization
- **Database Technologies:** MySQL, SQL
- **Economics & Finance:** Economic Research, Financial Modelling, Investment Analysis, Credit Risk Modelling, Corporate Finance

### Professional Links

- **GitHub:** https://github.com/jamesafful25
- **Portfolio:** https://jamesafful25.github.io/james-afful-portfolio/
- **Email:** james.afful47@gmail.com

---

## License

This project is available for learning, demonstration and portfolio purposes. Add a formal license file if you intend to grant specific reuse or distribution permissions.


**CrediScope – Intelligent Credit Risk Assessment and Loan Default Prediction.**
