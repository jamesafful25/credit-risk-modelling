
import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

import SummaryCard from '../components/SummaryCard'


function Dashboard() {

    // =====================================
    // 1. NAVIGATION
    // =====================================

    const navigate = useNavigate()


    // =====================================
    // 2. DASHBOARD STATES
    // =====================================

    const [statistics, setStatistics] = useState(null)

    const [applications, setApplications] = useState([])

    const [loading, setLoading] = useState(true)

    const [error, setError] = useState('')


    // =====================================
    // 3. FETCH DASHBOARD DATA
    // =====================================

    const fetchDashboardData = useCallback(async () => {

        setLoading(true)
        setError('')

        try {

            // Retrieve dashboard statistics and application records.

            const [statisticsResponse, applicationsResponse] =
                await Promise.all([

                    fetch(
                        'http://127.0.0.1:8000/dashboard/statistics'
                    ),

                    fetch(
                        'http://127.0.0.1:8000/applications/?page=1&page_size=100'
                    )

                ])


            // Check whether both API requests succeeded.

            if (!statisticsResponse.ok || !applicationsResponse.ok) {

                throw new Error(
                    'Unable to retrieve dashboard analytics.'
                )

            }


            // Convert API responses into JavaScript objects.

            const statisticsData = await statisticsResponse.json()

            const applicationsData = await applicationsResponse.json()


            // Save the retrieved data in React state.

            setStatistics(statisticsData)

            setApplications(applicationsData.items || [])

        }

        catch (err) {

            setError(err.message)

        }

        finally {

            setLoading(false)

        }

    }, [])


    // =====================================
    // 4. LOAD DATA WHEN PAGE OPENS
    // =====================================

    useEffect(() => {

        fetchDashboardData()

    }, [fetchDashboardData])


    // =====================================
    // 5. FORMAT ASSESSMENT DATES
    // =====================================

    const formatDate = (date) => {

        if (!date) {
            return 'Date unavailable'
        }

        const parsedDate = new Date(date)

        // Prevent invalid dates from appearing on the dashboard.

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Date unavailable'
        }

        return parsedDate.toLocaleString('en-GB', {
            dateStyle: 'medium',
            timeStyle: 'short'
        })

    }


    // =====================================
    // 6. CALCULATE SUMMARY VALUES
    // =====================================

    const totalApplications = statistics
        ? statistics.total_applications.toLocaleString()
        : '--'


    const averageProbability =
        statistics?.average_default_probability !== null &&
            statistics?.average_default_probability !== undefined

            ? `${statistics.average_default_probability.toFixed(2)}%`

            : '--'


    const latestApplication = statistics?.latest_application_id
        ? `#${statistics.latest_application_id}`
        : '--'


    const latestAssessment = formatDate(
        statistics?.latest_assessment_date
    )


    // =====================================
    // 7. PREPARE PROBABILITY VALUES
    // =====================================

    const probabilities = applications

        .map(application =>

            Number(application.default_probability_percentage)

        )

        .filter(value => Number.isFinite(value))


    // =====================================
    // 8. CALCULATE PROBABILITY DISTRIBUTION
    // =====================================

    const probabilityRanges = [

        { label: '0–10%', min: 0, max: 10 },

        { label: '10–20%', min: 10, max: 20 },

        { label: '20–30%', min: 20, max: 30 },

        { label: '30–40%', min: 30, max: 40 },

        { label: '40–50%', min: 40, max: 50 },

        { label: '50%+', min: 50, max: Infinity }

    ]


    const distribution = probabilityRanges.map(range => {

        const count = probabilities.filter(probability =>

            probability >= range.min &&
            probability < range.max

        ).length


        const percentage = probabilities.length > 0

            ? (count / probabilities.length) * 100

            : 0


        return {
            ...range,
            count,
            percentage
        }

    })


    // =====================================
    // 9. GET LATEST FIVE APPLICATIONS
    // =====================================

    const latestApplications = applications.slice(0, 5)


    // =====================================
    // 10. RENDER DASHBOARD
    // =====================================

    return (

        <section className="dashboard-content">

            {/* WELCOME SECTION */}

            <div className="welcome-section">

                <div>

                    <h1>Credit Risk Overview</h1>

                    <p>
                        Monitor loan default risk and evaluate borrower
                        creditworthiness.
                    </p>

                </div>


                <div className="dashboard-actions">

                    <button
                        className="assessment-button"
                        onClick={() => navigate('/loan-assessment')}
                    >
                        + New Assessment
                    </button>


                    <button
                        className="refresh-dashboard-btn"
                        onClick={fetchDashboardData}
                        disabled={loading}
                    >
                        {loading ? 'Refreshing...' : '↻ Refresh Dashboard'}
                    </button>

                </div>

            </div>


            {/* LOADING MESSAGE */}

            {loading && (

                <p className="dashboard-message">
                    Loading dashboard analytics...
                </p>

            )}


            {/* ERROR MESSAGE */}

            {!loading && error && (

                <div className="error-message">

                    <p>{error}</p>

                    <button
                        className="dashboard-retry-btn"
                        onClick={fetchDashboardData}
                    >
                        Try Again
                    </button>

                </div>

            )}


            {/* SUMMARY CARDS */}

            <div className="summary-grid">

                <SummaryCard
                    title="Total Applications"
                    value={loading ? '...' : error ? '--' : totalApplications}
                    description="Applications assessed"
                />


                <SummaryCard
                    title="Average Default Probability"
                    value={loading ? '...' : error ? '--' : averageProbability}
                    description="Average calibrated probability"
                />


                <SummaryCard
                    title="Latest Assessment"
                    value={loading ? '...' : error ? '--' : latestApplication}
                    description={
                        loading
                            ? 'Retrieving assessment'
                            : error
                                ? 'Statistics unavailable'
                                : latestAssessment
                    }
                />


                <SummaryCard
                    title="Model Status"
                    value="Active"
                    description="Calibrated XGBoost model"
                    valueClass="model-status"
                />

            </div>


            {!loading && !error && (

                <>

                    {/* PROBABILITY DISTRIBUTION */}

                    <div className="analytics-section dashboard-analytics-section">

                        <div className="section-heading">

                            <h2>Credit Risk Analytics</h2>

                            <p>
                                Distribution of calibrated default probabilities
                                across saved loan applications.
                            </p>

                        </div>


                        {probabilities.length === 0 ? (

                            <div className="analytics-placeholder">

                                <div className="analytics-icon">
                                    ▥
                                </div>

                                <h3>No Assessment Data Available</h3>

                                <p>
                                    Complete a loan assessment to begin
                                    generating dashboard analytics.
                                </p>

                                <button
                                    className="assessment-button"
                                    onClick={() => navigate('/loan-assessment')}
                                >
                                    Create First Assessment
                                </button>

                            </div>

                        ) : (

                            <>

                                <div className="dashboard-analytics-summary">

                                    <div>
                                        <span>Applications Analysed</span>

                                        <strong>
                                            {probabilities.length}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Highest Probability</span>

                                        <strong>
                                            {Math.max(...probabilities).toFixed(2)}%
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Lowest Probability</span>

                                        <strong>
                                            {Math.min(...probabilities).toFixed(2)}%
                                        </strong>
                                    </div>

                                </div>


                                <div className="dashboard-distribution">

                                    <h3>Default Probability Distribution</h3>

                                    <p>
                                        Percentage of assessed applications
                                        in each probability interval.
                                    </p>


                                    {distribution.map(range => (

                                        <div
                                            className="dashboard-distribution-row"
                                            key={range.label}
                                        >

                                            <span className="dashboard-range-label">
                                                {range.label}
                                            </span>


                                            <div className="dashboard-distribution-track">

                                                <div
                                                    className="dashboard-distribution-bar"
                                                    style={{
                                                        width: `${range.percentage}%`
                                                    }}
                                                />

                                            </div>


                                            <strong>
                                                {range.count}
                                            </strong>


                                            <small>
                                                {range.percentage.toFixed(1)}%
                                            </small>

                                        </div>

                                    ))}

                                </div>

                            </>

                        )}

                    </div>


                    {/* LATEST APPLICATIONS */}

                    <div className="analytics-section dashboard-latest-section">

                        <div className="section-heading">

                            <h2>Latest Loan Assessments</h2>

                            <p>
                                Recently recorded borrower assessments
                                and their calibrated default probabilities.
                            </p>

                        </div>


                        {latestApplications.length === 0 ? (

                            <p className="dashboard-message">
                                No applications have been recorded yet.
                            </p>

                        ) : (

                            <div className="table-container">

                                <table className="data-table">

                                    <thead>

                                        <tr>
                                            <th>Application ID</th>
                                            <th>Assessment Date</th>
                                            <th>Default Probability</th>
                                        </tr>

                                    </thead>


                                    <tbody>

                                        {latestApplications.map(application => (

                                            <tr key={application.application_id}>

                                                <td>
                                                    #{application.application_id}
                                                </td>

                                                <td>
                                                    {formatDate(application.assessment_date)}
                                                </td>

                                                <td>
                                                    {Number(
                                                        application.default_probability_percentage
                                                    ).toFixed(2)}%
                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        )}


                        <button
                            className="dashboard-view-all-btn"
                            onClick={() => navigate('/application-history')}
                        >
                            View All Applications →
                        </button>

                    </div>


                    {/* ANALYTICS INTERPRETATION */}

                    <div className="assessment-section">

                        <div className="form-section-heading">

                            <h2>Understanding the Analytics</h2>

                            <p>
                                The distribution groups saved applications
                                according to their calibrated model probabilities.
                                These intervals describe model outputs and are
                                not formal borrower risk classifications.
                            </p>

                            <p>
                                Dashboard distribution and latest assessment
                                details are based on the latest 100 records
                                returned by the application API.
                            </p>

                        </div>

                    </div>

                </>

            )}


            {/* MODEL INFORMATION */}

            <div className="assessment-section">

                <div className="form-section-heading">

                    <h2>Model Information</h2>

                    <p>
                        Default probabilities are generated using a model
                        trained on historical US LendingClub loan data.
                        The model has not been validated for Ghanaian
                        borrowers and should not be used as the sole
                        basis for credit decisions.
                    </p>

                </div>

            </div>


        </section>

    )

}


export default Dashboard
