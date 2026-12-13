
import { useState } from 'react'

function LoanAssessment() {

    // ==========================================
    // 1. BORROWER FORM DATA
    // ==========================================

    const [formData, setFormData] = useState({
        loan_amnt: '',
        annual_inc: '',
        fico_score: '',
        credit_history_months: '',
        dti: '',
        delinq_2yrs: '',
        inq_last_6mths: '',
        pub_rec: '',
        open_acc: '',
        total_acc: '',
        revol_bal: '',
        revol_util: '',
        emp_length: '',
        home_ownership: '',
        verification_status: '',
        purpose: ''
    })

    // ==========================================
    // 2. PREDICTION AND PAGE STATE
    // ==========================================

    const [prediction, setPrediction] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    // ==========================================
    // 3. SUMMARY FIELD LABELS
    // ==========================================

    const summaryFields = [
        ['Loan Amount', 'loan_amnt'],
        ['Annual Income', 'annual_inc'],
        ['FICO Score', 'fico_score'],
        ['Credit History (Months)', 'credit_history_months'],
        ['Debt-to-Income Ratio (%)', 'dti'],
        ['Delinquencies', 'delinq_2yrs'],
        ['Credit Inquiries', 'inq_last_6mths'],
        ['Public Records', 'pub_rec'],
        ['Open Credit Accounts', 'open_acc'],
        ['Total Credit Accounts', 'total_acc'],
        ['Revolving Balance', 'revol_bal'],
        ['Revolving Utilisation (%)', 'revol_util'],
        ['Employment Length', 'emp_length'],
        ['Home Ownership', 'home_ownership'],
        ['Verification Status', 'verification_status'],
        ['Loan Purpose', 'purpose']
    ]

    // ==========================================
    // 4. HANDLE INPUT CHANGES
    // ==========================================

    function handleInputChange(event) {

        const { name, value } = event.target

        setFormData(previousData => ({
            ...previousData,
            [name]: value
        }))

    }

    // ==========================================
    // 5. VALIDATE BORROWER INFORMATION
    // ==========================================

    function validateFormData() {

        const numericalFields = [
            'loan_amnt',
            'annual_inc',
            'fico_score',
            'credit_history_months',
            'dti',
            'delinq_2yrs',
            'inq_last_6mths',
            'pub_rec',
            'open_acc',
            'total_acc',
            'revol_bal',
            'revol_util'
        ]

        // Check numerical values
        for (const field of numericalFields) {

            const rawValue = formData[field]
            const value = Number(rawValue)

            if (
                rawValue.trim() === '' ||
                !Number.isFinite(value)
            ) {
                return `Please enter a valid number for ${field.replaceAll('_', ' ')}.`
            }

            if (value < 0) {
                return `${field.replaceAll('_', ' ')} cannot be negative.`
            }

        }

        // Loan amount
        if (Number(formData.loan_amnt) <= 0) {
            return 'Loan amount must be greater than zero.'
        }

        // FICO score
        const ficoScore = Number(formData.fico_score)

        if (
            !Number.isInteger(ficoScore) ||
            ficoScore < 300 ||
            ficoScore > 850
        ) {
            return 'FICO score must be a whole number between 300 and 850.'
        }

        // Revolving utilisation
        const revolUtil = Number(formData.revol_util)

        if (revolUtil > 100) {
            return 'Revolving utilisation must be between 0% and 100%.'
        }

        // Credit accounts
        const openAccounts = Number(formData.open_acc)
        const totalAccounts = Number(formData.total_acc)

        if (
            !Number.isInteger(openAccounts) ||
            !Number.isInteger(totalAccounts)
        ) {
            return 'Credit account values must be whole numbers.'
        }

        if (openAccounts > totalAccounts) {
            return 'Open credit accounts cannot exceed total credit accounts.'
        }

        // Other whole-number fields
        const integerFields = [
            'credit_history_months',
            'delinq_2yrs',
            'inq_last_6mths',
            'pub_rec'
        ]

        for (const field of integerFields) {

            if (!Number.isInteger(Number(formData[field]))) {
                return `${field.replaceAll('_', ' ')} must be a whole number.`
            }

        }

        // Categorical fields
        const categoricalFields = [
            'emp_length',
            'home_ownership',
            'verification_status',
            'purpose'
        ]

        for (const field of categoricalFields) {

            if (!formData[field]) {
                return `Please select ${field.replaceAll('_', ' ')}.`
            }

        }

        return ''

    }

    // ==========================================
    // 6. SUBMIT ASSESSMENT TO FASTAPI
    // ==========================================

    async function handleSubmit(event) {

        event.preventDefault()

        setError('')
        setPrediction(null)

        const validationError = validateFormData()

        if (validationError) {
            setError(validationError)
            return
        }

        setLoading(true)

        try {

            // Convert numerical inputs into numbers
            const applicationData = {

                ...formData,

                loan_amnt: Number(formData.loan_amnt),
                annual_inc: Number(formData.annual_inc),
                dti: Number(formData.dti),
                delinq_2yrs: Number(formData.delinq_2yrs),
                credit_history_months: Number(formData.credit_history_months),
                fico_score: Number(formData.fico_score),
                inq_last_6mths: Number(formData.inq_last_6mths),
                open_acc: Number(formData.open_acc),
                pub_rec: Number(formData.pub_rec),
                revol_bal: Number(formData.revol_bal),
                revol_util: Number(formData.revol_util),
                total_acc: Number(formData.total_acc)

            }

            // Send request to FastAPI
            const response = await fetch(
                'http://127.0.0.1:8000/predict',
                {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify(applicationData)
                }
            )

            const responseData = await response.json()

            // Handle backend errors
            if (!response.ok) {

                const detail = responseData.detail

                let errorMessage = 'The prediction request failed.'

                if (Array.isArray(detail)) {

                    errorMessage = detail
                        .map(item => {
                            return `${item.loc?.join('.')}: ${item.msg}`
                        })
                        .join('; ')

                } else if (typeof detail === 'string') {

                    errorMessage = detail

                }

                throw new Error(errorMessage)

            }

            // Save successful prediction
            setPrediction(responseData)

        } catch (error) {

            console.error('Prediction error:', error)

            setError(
                error.message ||
                'Unable to connect to the prediction service.'
            )

        } finally {

            setLoading(false)

        }

    }

    // ==========================================
    // 7. DETERMINE PROVISIONAL RISK CATEGORY
    // ==========================================

    const calibratedProbability = prediction
        ? prediction.default_probability_percentage
        : null

    let riskCategory = ''
    let riskColor = ''
    let riskBackground = ''

    if (calibratedProbability !== null) {

        if (calibratedProbability < 20) {

            riskCategory = 'LOW RISK'
            riskColor = '#237A3B'
            riskBackground = '#E8F5E9'

        } else if (calibratedProbability < 40) {

            riskCategory = 'MODERATE RISK'
            riskColor = '#9A6700'
            riskBackground = '#FFF4D6'

        } else {

            riskCategory = 'HIGH RISK'
            riskColor = '#A52A2A'
            riskBackground = '#FDECEC'

        }

    }

    // ==========================================
    // 8. DISPLAY LOAN ASSESSMENT PAGE
    // ==========================================

    return (

        <form
            className="dashboard-content"
            onSubmit={handleSubmit}
        >

            {/* PAGE INTRODUCTION */}

            <div className="welcome-section">

                <div>

                    <h1>Loan Assessment</h1>

                    <p>
                        Enter borrower information to evaluate loan
                        default probability.
                    </p>

                </div>

            </div>


            {/* 01. LOAN INFORMATION */}

            <div className="assessment-section">

                <div className="form-section-heading">

                    <h2>01. Loan Information</h2>

                    <p>
                        Basic information about the loan and borrower income.
                    </p>

                </div>

                <div className="assessment-form-grid">

                    <div className="form-group">

                        <label htmlFor="loan_amnt">Loan Amount</label>

                        <input
                            id="loan_amnt"
                            type="number"
                            name="loan_amnt"
                            value={formData.loan_amnt}
                            onChange={handleInputChange}
                            placeholder="e.g. 15000"
                            min="0.01"
                            step="any"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="annual_inc">Annual Income</label>

                        <input
                            id="annual_inc"
                            type="number"
                            name="annual_inc"
                            value={formData.annual_inc}
                            onChange={handleInputChange}
                            placeholder="e.g. 65000"
                            min="0"
                            step="any"
                            required
                        />

                    </div>

                </div>

            </div>


            {/* 02. CREDIT HISTORY */}

            <div className="assessment-section">

                <div className="form-section-heading">

                    <h2>02. Credit History</h2>

                    <p>
                        Information about the borrower's credit history
                        and repayment record.
                    </p>

                </div>

                <div className="assessment-form-grid">

                    <div className="form-group">

                        <label htmlFor="fico_score">FICO Credit Score</label>

                        <input
                            id="fico_score"
                            type="number"
                            name="fico_score"
                            value={formData.fico_score}
                            onChange={handleInputChange}
                            placeholder="300 - 850"
                            min="300"
                            max="850"
                            step="1"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="credit_history_months">
                            Credit History (Months)
                        </label>

                        <input
                            id="credit_history_months"
                            type="number"
                            name="credit_history_months"
                            value={formData.credit_history_months}
                            onChange={handleInputChange}
                            placeholder="e.g. 180"
                            min="0"
                            step="1"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="dti">
                            Debt-to-Income Ratio (%)
                        </label>

                        <input
                            id="dti"
                            type="number"
                            step="any"
                            name="dti"
                            value={formData.dti}
                            onChange={handleInputChange}
                            placeholder="e.g. 18.5"
                            min="0"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="delinq_2yrs">
                            Previous Delinquencies
                        </label>

                        <input
                            id="delinq_2yrs"
                            type="number"
                            name="delinq_2yrs"
                            value={formData.delinq_2yrs}
                            onChange={handleInputChange}
                            placeholder="e.g. 0"
                            min="0"
                            step="1"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="inq_last_6mths">
                            Credit Inquiries (Last 6 Months)
                        </label>

                        <input
                            id="inq_last_6mths"
                            type="number"
                            name="inq_last_6mths"
                            value={formData.inq_last_6mths}
                            onChange={handleInputChange}
                            placeholder="e.g. 1"
                            min="0"
                            step="1"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="pub_rec">Public Records</label>

                        <input
                            id="pub_rec"
                            type="number"
                            name="pub_rec"
                            value={formData.pub_rec}
                            onChange={handleInputChange}
                            placeholder="e.g. 0"
                            min="0"
                            step="1"
                            required
                        />

                    </div>

                </div>

            </div>


            {/* 03. FINANCIAL POSITION */}

            <div className="assessment-section">

                <div className="form-section-heading">

                    <h2>03. Financial Position</h2>

                    <p>
                        Information about existing credit accounts
                        and revolving credit.
                    </p>

                </div>

                <div className="assessment-form-grid">

                    <div className="form-group">

                        <label htmlFor="open_acc">Open Credit Accounts</label>

                        <input
                            id="open_acc"
                            type="number"
                            name="open_acc"
                            value={formData.open_acc}
                            onChange={handleInputChange}
                            placeholder="e.g. 10"
                            min="0"
                            step="1"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="total_acc">Total Credit Accounts</label>

                        <input
                            id="total_acc"
                            type="number"
                            name="total_acc"
                            value={formData.total_acc}
                            onChange={handleInputChange}
                            placeholder="e.g. 22"
                            min="0"
                            step="1"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="revol_bal">Revolving Balance</label>

                        <input
                            id="revol_bal"
                            type="number"
                            name="revol_bal"
                            value={formData.revol_bal}
                            onChange={handleInputChange}
                            placeholder="e.g. 12000"
                            min="0"
                            step="any"
                            required
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="revol_util">
                            Revolving Utilisation (%)
                        </label>

                        <input
                            id="revol_util"
                            type="number"
                            step="any"
                            name="revol_util"
                            value={formData.revol_util}
                            onChange={handleInputChange}
                            placeholder="e.g. 45"
                            min="0"
                            max="100"
                            required
                        />

                    </div>

                </div>

            </div>


            {/* 04. EMPLOYMENT AND LOAN PURPOSE */}

            <div className="assessment-section">

                <div className="form-section-heading">

                    <h2>04. Employment and Loan Purpose</h2>

                    <p>
                        Employment details, home ownership and
                        the reason for borrowing.
                    </p>

                </div>

                <div className="assessment-form-grid">

                    <div className="form-group">

                        <label htmlFor="emp_length">Employment Length</label>

                        <select
                            id="emp_length"
                            name="emp_length"
                            value={formData.emp_length}
                            onChange={handleInputChange}
                            required
                        >

                            <option value="" disabled>
                                Select employment length
                            </option>

                            <option value="Missing">Not provided</option>
                            <option value="< 1 year">Less than 1 year</option>
                            <option value="1 year">1 year</option>
                            <option value="2 years">2 years</option>
                            <option value="3 years">3 years</option>
                            <option value="4 years">4 years</option>
                            <option value="5 years">5 years</option>
                            <option value="6 years">6 years</option>
                            <option value="7 years">7 years</option>
                            <option value="8 years">8 years</option>
                            <option value="9 years">9 years</option>
                            <option value="10+ years">10+ years</option>

                        </select>

                    </div>

                    <div className="form-group">

                        <label htmlFor="home_ownership">Home Ownership</label>

                        <select
                            id="home_ownership"
                            name="home_ownership"
                            value={formData.home_ownership}
                            onChange={handleInputChange}
                            required
                        >

                            <option value="" disabled>
                                Select home ownership
                            </option>

                            <option value="RENT">Rent</option>
                            <option value="MORTGAGE">Mortgage</option>
                            <option value="OWN">Own</option>
                            <option value="OTHER">Other</option>
                            <option value="NONE">None</option>

                        </select>

                    </div>

                    <div className="form-group">

                        <label htmlFor="verification_status">
                            Income Verification Status
                        </label>

                        <select
                            id="verification_status"
                            name="verification_status"
                            value={formData.verification_status}
                            onChange={handleInputChange}
                            required
                        >

                            <option value="" disabled>
                                Select verification status
                            </option>

                            <option value="Verified">Verified</option>
                            <option value="Source Verified">
                                Source Verified
                            </option>
                            <option value="Not Verified">Not Verified</option>

                        </select>

                    </div>

                    <div className="form-group">

                        <label htmlFor="purpose">Loan Purpose</label>

                        <select
                            id="purpose"
                            name="purpose"
                            value={formData.purpose}
                            onChange={handleInputChange}
                            required
                        >

                            <option value="" disabled>
                                Select loan purpose
                            </option>

                            <option value="debt_consolidation">
                                Debt Consolidation
                            </option>
                            <option value="credit_card">Credit Card</option>
                            <option value="home_improvement">
                                Home Improvement
                            </option>
                            <option value="major_purchase">
                                Major Purchase
                            </option>
                            <option value="small_business">
                                Small Business
                            </option>
                            <option value="car">Car</option>
                            <option value="medical">Medical</option>
                            <option value="moving">Moving</option>
                            <option value="vacation">Vacation</option>
                            <option value="house">House</option>
                            <option value="other">Other</option>
                            <option value="renewable_energy">
                                Renewable Energy
                            </option>
                            <option value="wedding">Wedding</option>

                        </select>

                    </div>

                </div>

            </div>


            {/* 05. BORROWER ASSESSMENT SUMMARY */}

            {Object.values(formData).some(value => value !== '') && (

                <div className="assessment-section">

                    <div className="form-section-heading">

                        <h2>05. Borrower Assessment Summary</h2>

                        <p>
                            Review the borrower information entered before
                            submitting the assessment.
                        </p>

                    </div>

                    <div className="assessment-form-grid">

                        {summaryFields.map(([label, field]) => (

                            <div
                                key={field}
                                style={{
                                    padding: '14px',
                                    backgroundColor: '#FBFAF6',
                                    borderRadius: '8px'
                                }}
                            >

                                <p style={{
                                    color: '#829087',
                                    fontSize: '12px',
                                    marginBottom: '7px'
                                }}>
                                    {label}
                                </p>

                                <strong style={{
                                    color: '#26372F',
                                    fontSize: '14px'
                                }}>
                                    {formData[field] || 'Not entered'}
                                </strong>

                            </div>

                        ))}

                    </div>

                </div>

            )}


            {/* 06. SUBMIT ASSESSMENT */}

            <div className="assessment-section">

                <div className="form-section-heading">

                    <h2>06. Submit Assessment</h2>

                    <p>
                        Review the borrower information before
                        submitting the assessment.
                    </p>

                </div>

                <button
                    type="submit"
                    className="submit-assessment-btn"
                    disabled={loading}
                >

                    {loading
                        ? 'Processing Assessment...'
                        : 'Submit Assessment'
                    }

                </button>

            </div>


            {/* 07. ERROR MESSAGE */}

            {error && (

                <div
                    role="alert"
                    style={{
                        backgroundColor: '#FDECEC',
                        border: '1px solid #E8B8B8',
                        borderRadius: '8px',
                        padding: '18px',
                        marginBottom: '20px',
                        color: '#A52A2A'
                    }}
                >

                    <h3 style={{ marginBottom: '8px' }}>
                        Assessment Error
                    </h3>

                    <p>{error}</p>

                </div>

            )}


            {/* 08. PREDICTION RESULTS */}

            {prediction && (

                <div
                    className="assessment-section"
                    style={{
                        borderTop: '4px solid #087F5B'
                    }}
                >

                    <div className="form-section-heading">

                        <h2>07. Prediction Results</h2>

                        <p>
                            The calibrated XGBoost model has
                            completed the borrower assessment.
                        </p>

                    </div>


                    {/* CALIBRATED PROBABILITY AND RISK CATEGORY */}

                    <div
                        style={{
                            backgroundColor: '#F0F7F2',
                            borderRadius: '10px',
                            padding: '25px',
                            marginBottom: '20px'
                        }}
                    >

                        <p
                            style={{
                                color: '#52675A',
                                fontSize: '13px',
                                marginBottom: '10px'
                            }}
                        >
                            CALIBRATED DEFAULT PROBABILITY
                        </p>

                        <h1
                            style={{
                                color: '#087F5B',
                                fontSize: '42px',
                                marginBottom: '12px'
                            }}
                        >
                            {prediction.default_probability_percentage.toFixed(2)}%
                        </h1>

                        <div
                            style={{
                                display: 'inline-block',
                                padding: '10px 16px',
                                borderRadius: '8px',
                                backgroundColor: riskBackground,
                                marginBottom: '14px'
                            }}
                        >

                            <strong style={{ color: riskColor }}>
                                {riskCategory}
                            </strong>

                        </div>

                        <p
                            style={{
                                color: '#52675A',
                                fontSize: '13px'
                            }}
                        >
                            Estimated probability of loan default.
                        </p>

                    </div>


                    {/* ORIGINAL AND CALIBRATED PROBABILITIES */}

                    <div
                        className="assessment-form-grid"
                        style={{ marginBottom: '20px' }}
                    >

                        <div
                            style={{
                                padding: '18px',
                                backgroundColor: '#FBFAF6',
                                borderRadius: '8px'
                            }}
                        >

                            <p style={{ color: '#829087', fontSize: '12px' }}>
                                Original Model Probability
                            </p>

                            <h2 style={{
                                color: '#26372F',
                                marginTop: '8px'
                            }}>
                                {(prediction.original_default_probability * 100).toFixed(2)}%
                            </h2>

                        </div>

                        <div
                            style={{
                                padding: '18px',
                                backgroundColor: '#FBFAF6',
                                borderRadius: '8px'
                            }}
                        >

                            <p style={{ color: '#829087', fontSize: '12px' }}>
                                Calibrated Model Probability
                            </p>

                            <h2 style={{
                                color: '#087F5B',
                                marginTop: '8px'
                            }}>
                                {(prediction.calibrated_default_probability * 100).toFixed(2)}%
                            </h2>

                        </div>

                    </div>


                    {/* MODEL LIMITATIONS */}

                    <p
                        style={{
                            color: '#829087',
                            fontSize: '12px',
                            lineHeight: '1.7'
                        }}
                    >
                        This is a statistical estimate based on historical
                        US LendingClub loan data. The model has not been
                        validated for Ghanaian borrowers. The risk category
                        is a provisional analytical classification, not a
                        lending approval or rejection decision.
                    </p>

                </div>

            )}


            {/* GENERAL DISCLAIMER */}

            <p className="assessment-disclaimer">

                This model is based on historical US LendingClub loan data.
                It has not been validated for Ghanaian borrowers and should
                not be used as the sole basis for a lending decision.

            </p>

        </form>

    )

}

export default LoanAssessment
