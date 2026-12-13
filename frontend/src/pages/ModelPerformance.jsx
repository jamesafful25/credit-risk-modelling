
function ModelPerformance() {

    // =====================================
    // 1. MODEL VALIDATION RESULTS
    // =====================================

    const validationResults = [
        { model: 'Logistic Regression', roc: 0.6592, pr: 0.2604 },
        { model: 'Random Forest', roc: 0.6584, pr: 0.2605 },
        { model: 'Tuned XGBoost', roc: 0.6646, pr: 0.2662 }
    ]


    // =====================================
    // 2. TEST RESULTS
    // =====================================

    const testResults = [
        { model: 'Logistic Regression', roc: 0.6297, pr: 0.2164 },
        { model: 'Calibrated XGBoost', roc: 0.6646, pr: 0.2662 }
    ]


    // =====================================
    // 3. CALIBRATION RESULTS
    // =====================================

    const calibrationResults = [
        { dataset: 'Validation', metric: 'Brier Score', original: 0.129470, calibrated: 0.129463 },
        { dataset: 'Validation', metric: 'Log Loss', original: 0.419591, calibrated: 0.419537 },
        { dataset: 'Test', metric: 'Brier Score', original: 0.125663, calibrated: 0.125539 },
        { dataset: 'Test', metric: 'Log Loss', original: 0.412181, calibrated: 0.411822 }
    ]


    // =====================================
    // 4. SHAP FEATURE IMPORTANCE
    // =====================================

    const featureImportance = [
        { name: 'FICO Score', value: 0.271758 },
        { name: 'Annual Income', value: 0.271113 },
        { name: 'Loan Amount', value: 0.247706 },
        { name: 'Credit Inquiries', value: 0.142655 },
        { name: 'Revolving Utilisation', value: 0.113896 },
        { name: 'Credit Card Purpose', value: 0.068792 },
        { name: 'Small Business Purpose', value: 0.058875 },
        { name: 'Credit History', value: 0.049441 },
        { name: 'Employment Length', value: 0.042653 },
        { name: 'Total Accounts', value: 0.032024 }
    ]


    // =====================================
    // 5. XGBOOST TUNING CONFIGURATION
    // =====================================

    const tuningParameters = [
        { parameter: 'Learning Rate', value: '0.03' },
        { parameter: 'Maximum Tree Depth', value: '4' },
        { parameter: 'Minimum Child Weight', value: '5' },
        { parameter: 'Number of Estimators', value: '300' },
        { parameter: 'Subsample', value: '0.80' },
        { parameter: 'Column Subsample', value: '0.80' }
    ]


    // =====================================
    // 6. MODEL DEVELOPMENT WORKFLOW
    // =====================================

    const methodology = [
        {
            title: 'Target Engineering',
            description: 'Fully Paid loans were assigned 0. Charged Off and Default loans were assigned 1. Unresolved loan statuses were excluded.'
        },
        {
            title: 'Feature Selection',
            description: 'Selected 16 borrower and loan application predictors available at the application stage to avoid using post-origination information.'
        },
        {
            title: 'Missing Value Treatment',
            description: 'Numerical missing values were handled using median imputation. Missing categorical employment information was assigned a Missing category.'
        },
        {
            title: 'Feature Transformation',
            description: 'Numerical variables were standardised and categorical variables were transformed using One-Hot Encoding.'
        },
        {
            title: 'Chronological Data Splitting',
            description: 'Training data covered June 2007 to December 2011. Validation used 2012. Testing covered January 2013 to March 2016.'
        },
        {
            title: 'Baseline Modelling',
            description: 'Logistic Regression established a baseline for comparison against more complex machine-learning models.'
        },
        {
            title: 'Ensemble Modelling',
            description: 'Random Forest and XGBoost were developed and evaluated as non-linear alternatives to the Logistic Regression baseline.'
        },
        {
            title: 'Hyperparameter Optimisation',
            description: 'Random Forest and XGBoost underwent hyperparameter tuning. XGBoost was selected using cross-validation and validation performance.'
        },
        {
            title: 'Probability Calibration',
            description: 'Platt Scaling was applied to XGBoost probability estimates to improve probability calibration.'
        },
        {
            title: 'Model Explainability',
            description: 'SHAP was used to examine feature contributions and calculate mean absolute SHAP importance.'
        }
    ]


    // =====================================
    // 7. DATASET INFORMATION
    // =====================================

    const datasetStatistics = [
        { label: 'Mature Loan Records', value: '776,277' },
        { label: 'Defaulted Loans', value: '117,611' },
        { label: 'Observed Default Rate', value: '15.15%' },
        { label: 'Selected Predictors', value: '16' }
    ]


    const dataSplits = [
        {
            name: 'Training',
            period: 'Jun 2007 – Dec 2011',
            records: '39,786',
            defaultRate: '14.25%'
        },
        {
            name: 'Validation',
            period: 'Jan – Dec 2012',
            records: '53,367',
            defaultRate: '16.20%'
        },
        {
            name: 'Testing',
            period: 'Jan 2013 – Mar 2016',
            records: '683,124',
            defaultRate: '15.12%'
        }
    ]


    // =====================================
    // 8. RENDER PAGE
    // =====================================

    return (

        <section className="dashboard-content model-performance-page">

            {/* PAGE INTRODUCTION */}

            <div className="welcome-section">
                <div>
                    <h1>Model Performance</h1>
                    <p>
                        Machine learning evaluation, optimisation,
                        calibration and explainability.
                    </p>
                </div>
            </div>


            {/* MODEL PERFORMANCE SUMMARY */}

            <div className="summary-grid model-summary-grid">

                <div className="summary-card">
                    <div className="summary-card-content">
                        <p>Selected Model</p>
                        <h2 className="model-status">XGBoost</h2>
                        <small>Platt calibrated</small>
                    </div>
                </div>

                <div className="summary-card">
                    <div className="summary-card-content">
                        <p>Validation ROC-AUC</p>
                        <h2>0.6646</h2>
                        <small>Best recorded validation result</small>
                    </div>
                </div>

                <div className="summary-card">
                    <div className="summary-card-content">
                        <p>Test ROC-AUC</p>
                        <h2>0.6646</h2>
                        <small>Calibrated XGBoost</small>
                    </div>
                </div>

                <div className="summary-card">
                    <div className="summary-card-content">
                        <p>Test PR-AUC</p>
                        <h2>0.2662</h2>
                        <small>Calibrated XGBoost</small>
                    </div>
                </div>

            </div>


            {/* DATASET OVERVIEW */}

            <div className="analytics-section">

                <div className="section-heading">
                    <h2>Dataset Overview</h2>
                    <p>
                        Summary of the mature LendingClub accepted-loan
                        dataset used for model development.
                    </p>
                </div>

                {/* Dedicated four-card grid */}

                <div className="summary-grid model-dataset-grid">

                    {datasetStatistics.map(item => (

                        <div className="summary-card" key={item.label}>
                            <div className="summary-card-content">
                                <p>{item.label}</p>
                                <h2>{item.value}</h2>
                            </div>
                        </div>

                    ))}

                </div>

            </div>


            {/* CHRONOLOGICAL DATA SPLIT */}

            <div className="analytics-section">

                <div className="section-heading">
                    <h2>Chronological Data Split</h2>
                    <p>
                        Historical observations were separated by time
                        to evaluate performance on later loan periods.
                    </p>
                </div>

                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Dataset</th>
                                <th>Period</th>
                                <th>Records</th>
                                <th>Default Rate</th>
                            </tr>
                        </thead>

                        <tbody>
                            {dataSplits.map(item => (
                                <tr key={item.name}>
                                    <td>{item.name}</td>
                                    <td>{item.period}</td>
                                    <td>{item.records}</td>
                                    <td>{item.defaultRate}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

            </div>


            {/* MODELLING METHODOLOGY */}

            <div className="analytics-section">

                <div className="section-heading">
                    <h2>Modelling Methodology</h2>
                    <p>
                        The main processing and modelling stages
                        undertaken in the credit-risk project.
                    </p>
                </div>

                <div className="methodology-list">

                    {methodology.map((item, index) => (
                        <div className="methodology-item" key={item.title}>

                            <div className="methodology-number">
                                {index + 1}
                            </div>

                            <div className="methodology-content">
                                <h3>{item.title}</h3>
                                <p>{item.description}</p>
                            </div>

                        </div>
                    ))}

                </div>

            </div>


            {/* MODEL VALIDATION COMPARISON */}

            <div className="analytics-section">

                <div className="section-heading">
                    <h2>Model Comparison – Validation</h2>
                    <p>
                        Logistic Regression, Random Forest and tuned
                        XGBoost validation performance.
                    </p>
                </div>

                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Model</th>
                                <th>ROC-AUC</th>
                                <th>PR-AUC</th>
                            </tr>
                        </thead>

                        <tbody>
                            {validationResults.map(result => (
                                <tr key={result.model}>
                                    <td>{result.model}</td>
                                    <td>{result.roc.toFixed(4)}</td>
                                    <td>{result.pr.toFixed(4)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

            </div>


            {/* HYPERPARAMETER TUNING */}

            <div className="analytics-section">

                <div className="section-heading">
                    <h2>Selected XGBoost Configuration</h2>
                    <p>
                        Hyperparameters selected during model tuning.
                    </p>
                </div>

                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Parameter</th>
                                <th>Selected Value</th>
                            </tr>
                        </thead>

                        <tbody>
                            {tuningParameters.map(item => (
                                <tr key={item.parameter}>
                                    <td>{item.parameter}</td>
                                    <td>{item.value}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <p className="model-performance-note">
                    Best recorded cross-validation ROC-AUC:
                    <strong> 0.6679</strong>.
                </p>

            </div>


            {/* TEST SET PERFORMANCE */}

            <div className="analytics-section">

                <div className="section-heading">
                    <h2>Test Set Model Comparison</h2>
                    <p>
                        Recorded test performance for models with
                        available test results.
                    </p>
                </div>

                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Model</th>
                                <th>ROC-AUC</th>
                                <th>PR-AUC</th>
                            </tr>
                        </thead>

                        <tbody>
                            {testResults.map(result => (
                                <tr key={result.model}>
                                    <td>{result.model}</td>
                                    <td>{result.roc.toFixed(4)}</td>
                                    <td>{result.pr.toFixed(4)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <p className="model-performance-note">
                    Random Forest test metrics are not included because
                    a confirmed test result is not available in the
                    recorded project results.
                </p>

            </div>


            {/* PROBABILITY CALIBRATION */}

            <div className="analytics-section">

                <div className="section-heading">
                    <h2>Platt Scaling – Probability Calibration</h2>
                    <p>
                        Comparison of original and calibrated XGBoost
                        probability estimates.
                    </p>
                </div>

                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Dataset</th>
                                <th>Metric</th>
                                <th>Original</th>
                                <th>Calibrated</th>
                            </tr>
                        </thead>

                        <tbody>
                            {calibrationResults.map(result => (
                                <tr key={`${result.dataset}-${result.metric}`}>
                                    <td>{result.dataset}</td>
                                    <td>{result.metric}</td>
                                    <td>{result.original.toFixed(6)}</td>
                                    <td>{result.calibrated.toFixed(6)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

            </div>


            {/* SHAP FEATURE IMPORTANCE */}

            <div className="analytics-section">

                <div className="section-heading">
                    <h2>Explainable AI – SHAP Analysis</h2>
                    <p>
                        Ten leading features ranked by mean absolute
                        SHAP value.
                    </p>
                </div>

                <div className="feature-importance-container">

                    {featureImportance.map(feature => (
                        <div className="feature-importance-row" key={feature.name}>

                            <div className="feature-importance-label">
                                <span>{feature.name}</span>
                                <strong>{feature.value.toFixed(4)}</strong>
                            </div>

                            <div className="feature-importance-track">
                                <div
                                    className="feature-importance-bar"
                                    style={{
                                        width: `${feature.value / featureImportance[0].value * 100}%`
                                    }}
                                />
                            </div>

                        </div>
                    ))}

                </div>

                <p className="model-performance-note">
                    SHAP values are measured on the model output scale.
                    They represent feature contribution magnitude,
                    not percentages or causal effects.
                </p>

            </div>


            {/* DEPLOYMENT SUMMARY */}

            <div className="analytics-section">

                <div className="section-heading">
                    <h2>Model Deployment</h2>
                    <p>
                        Integration of the trained model into the
                        CrediScope application.
                    </p>
                </div>

                <div className="methodology-list">

                    <div className="methodology-item">
                        <div className="methodology-number">1</div>
                        <div className="methodology-content">
                            <h3>Model Packaging</h3>
                            <p>
                                Saved the preprocessing pipeline,
                                XGBoost model, Platt calibrator and
                                feature definitions using Joblib.
                            </p>
                        </div>
                    </div>

                    <div className="methodology-item">
                        <div className="methodology-number">2</div>
                        <div className="methodology-content">
                            <h3>FastAPI Integration</h3>
                            <p>
                                Loaded the saved model package and
                                exposed a prediction endpoint for
                                borrower applications.
                            </p>
                        </div>
                    </div>

                    <div className="methodology-item">
                        <div className="methodology-number">3</div>
                        <div className="methodology-content">
                            <h3>MySQL Persistence</h3>
                            <p>
                                Stored borrower application information
                                and original and calibrated prediction
                                probabilities in MySQL.
                            </p>
                        </div>
                    </div>

                    <div className="methodology-item">
                        <div className="methodology-number">4</div>
                        <div className="methodology-content">
                            <h3>React Dashboard</h3>
                            <p>
                                Connected the prediction API and
                                application database to the CrediScope
                                user interface.
                            </p>
                        </div>
                    </div>

                </div>

            </div>


            {/* MODEL LIMITATIONS */}

            <div className="assessment-section">

                <div className="form-section-heading">

                    <h2>Evaluation Considerations and Limitations</h2>

                    <p>
                        The dataset contains accepted LendingClub
                        applications only. Results may not generalise
                        to rejected applicants or other lending
                        populations.
                    </p>

                    <p>
                        The test dataset was used during iterative
                        calibration analysis. Its results should not
                        be treated as a completely untouched final
                        evaluation.
                    </p>

                    <p>
                        The model has not been validated for Ghanaian
                        borrowers and should not be used as the sole
                        basis for credit decisions.
                    </p>

                </div>

            </div>

        </section>

    )
}

export default ModelPerformance
