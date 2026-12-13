import { useState, useEffect, useCallback, useMemo } from 'react'

function RiskAnalytics() {
    // 1. APPLICATION DATA STATES
    const [applications, setApplications] = useState([])
    const [totalApplications, setTotalApplications] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // 2. FETCH APPLICATION DATA
    const fetchApplications = useCallback(async () => {
        setLoading(true)
        setError('')

        try {
            const response = await fetch(
                'http://127.0.0.1:8000/applications/?page=1&page_size=100'
            )

            if (!response.ok) {
                throw new Error('Unable to retrieve application data.')
            }

            const data = await response.json()

            if (!Array.isArray(data.items)) {
                throw new Error('The application API returned an unexpected response.')
            }

            setApplications(data.items)
            setTotalApplications(Number(data.total) || data.items.length)
        } catch (err) {
            setError(err.message || 'An unexpected error occurred while loading analytics.')
        } finally {
            setLoading(false)
        }
    }, [])

    // 3. LOAD DATA WHEN PAGE OPENS
    useEffect(() => {
        fetchApplications()
    }, [fetchApplications])

    // 4. PREPARE VALID PROBABILITY DATA
    const probabilities = useMemo(() => {
        return applications
            .map(application => Number(application.default_probability_percentage))
            .filter(probability =>
                Number.isFinite(probability) && probability >= 0 && probability <= 100
            )
    }, [applications])

    const averageProbability = probabilities.length > 0
        ? probabilities.reduce((total, value) => total + value, 0) / probabilities.length
        : 0

    const highestProbability = probabilities.length > 0
        ? Math.max(...probabilities)
        : 0

    const lowestProbability = probabilities.length > 0
        ? Math.min(...probabilities)
        : 0

    // 5. CLASSIFY APPLICATIONS
    const riskCategories = [
        { label: 'Low', description: 'Below 20%', min: 0, max: 20 },
        { label: 'Moderate', description: '20% to below 40%', min: 20, max: 40 },
        { label: 'High', description: '40% and above', min: 40, max: Infinity }
    ]

    const classifiedApplications = useMemo(() => {
        return applications.map(application => {
            const probability = Number(application.default_probability_percentage)
            let category = 'Unclassified'

            if (
                Number.isFinite(probability) &&
                probability >= 0 &&
                probability <= 100
            ) {
                if (probability < 20) {
                    category = 'Low'
                } else if (probability < 40) {
                    category = 'Moderate'
                } else {
                    category = 'High'
                }
            }

            return { ...application, riskCategory: category }
        })
    }, [applications])

    const validClassifiedApplications = classifiedApplications.filter(
        application => application.riskCategory !== 'Unclassified'
    )

    const unclassifiedCount = classifiedApplications.length -
        validClassifiedApplications.length

    // 6. CALCULATE CATEGORY COMPOSITION
    const categorySummary = riskCategories.map(category => {
        const count = validClassifiedApplications.filter(
            application => application.riskCategory === category.label
        ).length

        const percentage = validClassifiedApplications.length > 0
            ? (count / validClassifiedApplications.length) * 100
            : 0

        return { ...category, count, percentage }
    })

    const largestCategory = [...categorySummary].sort(
        (a, b) => b.count - a.count
    )[0]

    const highRiskCategory = categorySummary.find(
        category => category.label === 'High'
    )

    // 7. GENERATE PORTFOLIO INSIGHTS
    const portfolioInsights = []

    if (validClassifiedApplications.length > 0) {
        portfolioInsights.push(
            `${largestCategory.label} probability applications represent the largest category, accounting for ${largestCategory.percentage.toFixed(1)}% of classifiable records.`
        )

        portfolioInsights.push(
            `${highRiskCategory.count} applications (${highRiskCategory.percentage.toFixed(1)}%) fall within the High category, with calibrated default probabilities of 40% or above.`
        )

        if (averageProbability >= 40) {
            portfolioInsights.push(
                'The average calibrated default probability is within the High category. Review the underlying applications carefully.'
            )
        } else if (averageProbability >= 20) {
            portfolioInsights.push(
                'The average calibrated default probability is within the Moderate category.'
            )
        } else {
            portfolioInsights.push(
                'The average calibrated default probability is within the Low category.'
            )
        }
    }

    // 8. CREATE PROBABILITY DISTRIBUTION
    const probabilityRanges = [
        { label: '0–10%', min: 0, max: 10 },
        { label: '10–20%', min: 10, max: 20 },
        { label: '20–30%', min: 20, max: 30 },
        { label: '30–40%', min: 30, max: 40 },
        { label: '40–50%', min: 40, max: 50 },
        { label: '50%+', min: 50, max: Infinity }
    ]

    const distribution = probabilityRanges.map(range => {
        const count = probabilities.filter(
            probability => probability >= range.min && probability < range.max
        ).length

        const percentage = probabilities.length > 0
            ? (count / probabilities.length) * 100
            : 0

        return { ...range, count, percentage }
    })

    // 9. CALCULATE MONTHLY RISK TRENDS
    const monthlyRiskGroups = validClassifiedApplications.reduce(
        (monthlyGroups, application) => {
            const assessmentDate = new Date(application.assessment_date)

            if (Number.isNaN(assessmentDate.getTime())) {
                return monthlyGroups
            }

            const year = assessmentDate.getFullYear()
            const month = String(assessmentDate.getMonth() + 1).padStart(2, '0')
            const monthKey = `${year}-${month}`

            if (!monthlyGroups[monthKey]) {
                monthlyGroups[monthKey] = {
                    monthKey,
                    monthLabel: assessmentDate.toLocaleDateString('en-GB', {
                        month: 'short',
                        year: 'numeric'
                    }),
                    Low: 0,
                    Moderate: 0,
                    High: 0,
                    total: 0
                }
            }

            const category = application.riskCategory
            monthlyGroups[monthKey][category] += 1
            monthlyGroups[monthKey].total += 1

            return monthlyGroups
        },
        {}
    )

    const monthlyRiskTrend = Object.values(monthlyRiskGroups)
        .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
        .slice(-12)

    const highestMonthlyCount = Math.max(
        1,
        ...monthlyRiskTrend.map(month => month.total)
    )

    // 10. RENDER PAGE
    return (
        <section className="dashboard-content">
            {/* PAGE INTRODUCTION */}
            <div className="welcome-section">
                <div>
                    <h1>Risk Analytics</h1>
                    <p>
                        Analyse calibrated default probabilities across assessed
                        loan applications.
                    </p>
                </div>

                <button
                    className="refresh-dashboard-btn"
                    onClick={fetchApplications}
                    disabled={loading}
                >
                    {loading ? 'Refreshing...' : '↻ Refresh Analytics'}
                </button>
            </div>

            {/* LOADING MESSAGE */}
            {loading && (
                <p className="dashboard-message">
                    Loading risk analytics...
                </p>
            )}

            {/* ERROR MESSAGE */}
            {!loading && error && (
                <div className="error-message">
                    <p>{error}</p>
                    <button
                        className="refresh-dashboard-btn"
                        onClick={fetchApplications}
                    >
                        Try Again
                    </button>
                </div>
            )}

            {!loading && !error && (
                <>
                    {/* SUMMARY CARDS */}
                    <div className="summary-grid">
                        <div className="summary-card">
                            <div className="summary-card-content">
                                <p>Applications Analysed</p>
                                <h2>{applications.length}</h2>
                                <small>
                                    {totalApplications} total saved applications
                                </small>
                            </div>
                        </div>

                        <div className="summary-card">
                            <div className="summary-card-content">
                                <p>Average Default Probability</p>
                                <h2>{averageProbability.toFixed(2)}%</h2>
                                <small>
                                    Based on {probabilities.length} valid probabilities
                                </small>
                            </div>
                        </div>

                        <div className="summary-card">
                            <div className="summary-card-content">
                                <p>Highest Probability</p>
                                <h2>{highestProbability.toFixed(2)}%</h2>
                                <small>Highest observed application probability</small>
                            </div>
                        </div>

                        <div className="summary-card">
                            <div className="summary-card-content">
                                <p>Lowest Probability</p>
                                <h2>{lowestProbability.toFixed(2)}%</h2>
                                <small>Lowest observed application probability</small>
                            </div>
                        </div>
                    </div>

                    {/* PORTFOLIO RISK CLASSIFICATION */}
                    <div className="analytics-section">
                        <div className="section-heading">
                            <h2>Portfolio Risk Classification</h2>
                            <p>
                                Applications grouped into provisional categories
                                using calibrated default probability.
                            </p>
                        </div>

                        {applications.length === 0 ? (
                            <div className="analytics-placeholder">
                                <h3>No Application Data</h3>
                                <p>
                                    Complete a loan assessment to begin generating
                                    risk analytics.
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="summary-grid">
                                    {categorySummary.map(category => (
                                        <div
                                            className="summary-card"
                                            key={category.label}
                                        >
                                            <div className="summary-card-content">
                                                <p>{category.label} Probability</p>
                                                <h2>{category.count}</h2>
                                                <small>
                                                    {category.description}
                                                    {' · '}
                                                    {category.percentage.toFixed(1)}%
                                                    {' of classifiable applications'}
                                                </small>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {unclassifiedCount > 0 && (
                                    <p className="analytics-note">
                                        {unclassifiedCount} application(s) have a
                                        missing or invalid probability and were
                                        excluded from the category percentages.
                                    </p>
                                )}
                            </>
                        )}
                    </div>

                    {/* PORTFOLIO INSIGHTS */}
                    {portfolioInsights.length > 0 && (
                        <div className="assessment-section">
                            <div className="form-section-heading">
                                <h2>Portfolio Insights</h2>
                                <p>
                                    Observations generated from the applications
                                    currently analysed.
                                </p>
                            </div>

                            <div className="portfolio-insights">
                                {portfolioInsights.map((insight, index) => (
                                    <div
                                        className="portfolio-insight-item"
                                        key={index}
                                    >
                                        <span className="insight-number">
                                            {index + 1}
                                        </span>
                                        <p>{insight}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* MONTHLY RISK CATEGORY TREND */}
                    <div className="analytics-section">
                        <div className="section-heading">
                            <h2>Monthly Risk Category Trend</h2>
                            <p>
                                Number of assessed applications in each provisional
                                risk category by month.
                            </p>
                        </div>

                        {monthlyRiskTrend.length === 0 ? (
                            <div className="analytics-placeholder">
                                <h3>No Monthly Trend Data</h3>
                                <p>
                                    Valid assessment dates are not available for
                                    the current application records.
                                </p>
                            </div>
                        ) : (
                            <div className="monthly-risk-trend">
                                <div className="monthly-trend-legend">
                                    <span>
                                        <i className="trend-legend-dot low"></i>
                                        Low
                                    </span>
                                    <span>
                                        <i className="trend-legend-dot moderate"></i>
                                        Moderate
                                    </span>
                                    <span>
                                        <i className="trend-legend-dot high"></i>
                                        High
                                    </span>
                                </div>

                                {monthlyRiskTrend.map(month => (
                                    <div
                                        className="monthly-trend-row"
                                        key={month.monthKey}
                                    >
                                        <div className="monthly-trend-month">
                                            <strong>{month.monthLabel}</strong>
                                            <small>
                                                {month.total} applications
                                            </small>
                                        </div>

                                        <div className="monthly-trend-series">
                                            {['Low', 'Moderate', 'High'].map(category => (
                                                <div
                                                    className="monthly-trend-item"
                                                    key={category}
                                                >
                                                    <span>{category}</span>
                                                    <div className="monthly-trend-track">
                                                        <div
                                                            className={`monthly-trend-bar ${category.toLowerCase()}`}
                                                            style={{
                                                                width: `${(month[category] / highestMonthlyCount) * 100}%`
                                                            }}
                                                        />
                                                    </div>
                                                    <strong>{month[category]}</strong>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* DEFAULT PROBABILITY DISTRIBUTION */}
                    <div className="analytics-section">
                        <div className="section-heading">
                            <h2>Default Probability Distribution</h2>
                            <p>
                                Number of applications within each probability interval.
                            </p>
                        </div>

                        {probabilities.length === 0 ? (
                            <div className="analytics-placeholder">
                                <h3>No Valid Probability Data</h3>
                                <p>
                                    Complete a loan assessment to begin generating
                                    probability distribution analytics.
                                </p>
                            </div>
                        ) : (
                            <div className="risk-distribution">
                                {distribution.map(range => (
                                    <div
                                        className="distribution-row"
                                        key={range.label}
                                    >
                                        <div className="distribution-label">
                                            <span>{range.label}</span>
                                            <strong>{range.count}</strong>
                                        </div>

                                        <div className="distribution-track">
                                            <div
                                                className="distribution-bar"
                                                style={{
                                                    width: `${range.percentage}%`
                                                }}
                                            />
                                        </div>

                                        <small>
                                            {range.percentage.toFixed(1)}%
                                        </small>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ANALYTICS EXPLANATION */}
                    <div className="assessment-section">
                        <div className="form-section-heading">
                            <h2>How to Interpret These Results</h2>
                            <p>
                                The provisional categories use the following
                                probability thresholds: Low is below 20%,
                                Moderate is 20% to below 40%, and High is 40% or above.
                            </p>
                            <p>
                                These are analytical groupings of model predictions,
                                not validated borrower risk ratings or lending
                                decision rules.
                            </p>
                            <p>
                                The analytics currently retrieve the latest 100
                                application records from the API. The monthly trend
                                therefore reflects those retrieved records, not
                                necessarily the entire historical portfolio.
                            </p>
                        </div>
                    </div>

                    {/* MODEL DISCLAIMER */}
                    <div className="assessment-section">
                        <div className="form-section-heading">
                            <h2>Model Limitations</h2>
                            <p>
                                This model was trained on historical US LendingClub
                                loan data. It has not been validated for Ghanaian
                                borrowers and should not be used as the sole basis
                                for credit decisions.
                            </p>
                        </div>
                    </div>
                </>
            )}
        </section>
    )
}

export default RiskAnalytics
