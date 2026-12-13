
import { Fragment, useState, useEffect, useCallback } from 'react'

function ApplicationHistory() {

    // =====================================
    // 1. APPLICATION DATA
    // =====================================

    const [applications, setApplications] = useState([])
    const [totalApplications, setTotalApplications] = useState(0)

    // Portfolio-wide statistics.
    const [historyStatistics, setHistoryStatistics] = useState(null)


    // =====================================
    // 2. LOADING AND ERROR STATES
    // =====================================

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [statisticsError, setStatisticsError] = useState('')


    // =====================================
    // 3. PAGINATION
    // =====================================

    const [currentPage, setCurrentPage] = useState(1)

    const pageSize = 10

    const [totalPages, setTotalPages] = useState(0)


    // =====================================
    // 4. SEARCH AND FILTER STATES
    // =====================================

    const [searchTerm, setSearchTerm] = useState('')
    const [probabilityFilter, setProbabilityFilter] = useState('all')


    // =====================================
    // 5. APPLICATION DETAILS STATE
    // =====================================

    const [expandedApplication, setExpandedApplication] = useState(null)


    // =====================================
    // 6. FETCH APPLICATION HISTORY
    // =====================================

    const fetchApplications = useCallback(async () => {

        setLoading(true)
        setError('')

        try {

            // STEP 1: Prepare API query parameters.

            const queryParameters = new URLSearchParams({

                page: String(currentPage),

                page_size: String(pageSize),

                search_term: searchTerm.trim(),

                probability_filter: probabilityFilter

            })


            // STEP 2: Send request to FastAPI.

            const response = await fetch(
                `http://127.0.0.1:8000/applications/?${queryParameters.toString()}`
            )


            // STEP 3: Check the server response.

            if (!response.ok) {

                throw new Error(
                    'Unable to retrieve application history.'
                )

            }


            // STEP 4: Convert response into JavaScript data.

            const data = await response.json()


            // STEP 5: Update application records and pagination.

            setApplications(data.items || [])

            setTotalApplications(data.total || 0)

            setTotalPages(data.total_pages || 0)

        } catch (err) {

            setError(err.message)

            setApplications([])

            setTotalApplications(0)

            setTotalPages(0)

        } finally {

            setLoading(false)

        }

    }, [
        currentPage,
        pageSize,
        searchTerm,
        probabilityFilter
    ])


    // =====================================
    // 7. FETCH PORTFOLIO STATISTICS
    // =====================================

    const fetchHistoryStatistics = useCallback(async () => {

        setStatisticsError('')

        try {

            const response = await fetch(
                'http://127.0.0.1:8000/applications/statistics'
            )

            if (!response.ok) {

                throw new Error(
                    'Unable to retrieve application statistics.'
                )

            }

            const data = await response.json()

            setHistoryStatistics(data)

        } catch (err) {

            setStatisticsError(err.message)

        }

    }, [])


    // =====================================
    // 8. LOAD APPLICATIONS WHEN PARAMETERS CHANGE
    // =====================================

    useEffect(() => {

        fetchApplications()

    }, [fetchApplications])


    // =====================================
    // 9. LOAD PORTFOLIO STATISTICS
    // =====================================

    useEffect(() => {

        fetchHistoryStatistics()

    }, [fetchHistoryStatistics])


    // =====================================
    // 10. REFRESH BOTH DATA SOURCES
    // =====================================

    const refreshHistory = async () => {

        await Promise.all([

            fetchApplications(),

            fetchHistoryStatistics()

        ])

    }


    // =====================================
    // 11. FORMAT CURRENCY
    // =====================================

    const formatCurrency = (value) => {

        if (
            value === null ||
            value === undefined ||
            !Number.isFinite(Number(value))
        ) {

            return '--'

        }

        return new Intl.NumberFormat('en-US', {

            style: 'currency',

            currency: 'USD',

            maximumFractionDigits: 0

        }).format(Number(value))

    }


    // =====================================
    // 12. FORMAT ASSESSMENT DATE
    // =====================================

    const formatDate = (date) => {

        if (!date) {

            return 'Date unavailable'

        }

        const parsedDate = new Date(date)

        if (Number.isNaN(parsedDate.getTime())) {

            return 'Date unavailable'

        }

        return parsedDate.toLocaleString('en-GB', {

            dateStyle: 'medium',

            timeStyle: 'short'

        })

    }


    // =====================================
    // 13. FORMAT NUMERIC VALUES
    // =====================================

    const formatNumber = (value, decimals = 0) => {

        if (
            value === null ||
            value === undefined ||
            !Number.isFinite(Number(value))
        ) {

            return '--'

        }

        return Number(value).toLocaleString('en-US', {

            minimumFractionDigits: decimals,

            maximumFractionDigits: decimals

        })

    }


    // =====================================
    // 14. HANDLE SEARCH CHANGES
    // =====================================

    const handleSearchChange = (event) => {

        setSearchTerm(event.target.value)

        // Return to the first page when search changes.

        setCurrentPage(1)

        setExpandedApplication(null)

    }


    // =====================================
    // 15. HANDLE PROBABILITY FILTER CHANGES
    // =====================================

    const handleProbabilityFilterChange = (event) => {

        setProbabilityFilter(event.target.value)

        // Return to the first page when filter changes.

        setCurrentPage(1)

        setExpandedApplication(null)

    }


    // =====================================
    // 16. EXPAND OR COLLAPSE APPLICATION
    // =====================================

    const toggleApplicationDetails = (applicationId) => {

        setExpandedApplication(currentId =>

            currentId === applicationId
                ? null
                : applicationId

        )

    }


    // =====================================
    // 17. RESET SEARCH AND FILTERS
    // =====================================

    const resetFilters = () => {

        setSearchTerm('')

        setProbabilityFilter('all')

        setCurrentPage(1)

        setExpandedApplication(null)

    }


    // =====================================
    // 18. APPLICATION HISTORY PAGE
    // =====================================

    return (

        <div className="dashboard-content application-history-page">


            {/* PAGE INTRODUCTION */}

            <div className="welcome-section">

                <div>

                    <h1>Application History</h1>

                    <p>
                        Review and monitor previously assessed loan applications.
                    </p>

                </div>


                <button
                    className="history-refresh-btn"
                    onClick={refreshHistory}
                    disabled={loading}
                >

                    {loading ? 'Refreshing...' : '↻ Refresh Records'}

                </button>

            </div>


            {/* PORTFOLIO SUMMARY */}

            <div className="history-summary-grid">


                {/* TOTAL APPLICATIONS */}

                <div className="history-summary-card">

                    <div className="history-summary-icon">
                        ▤
                    </div>

                    <div>

                        <p>Total Applications</p>

                        <h2>
                            {historyStatistics
                                ? formatNumber(historyStatistics.total_applications)
                                : '...'
                            }
                        </h2>

                        <small>Recorded loan assessments</small>

                    </div>

                </div>


                {/* AVERAGE DEFAULT PROBABILITY */}

                <div className="history-summary-card">

                    <div className="history-summary-icon">
                        %
                    </div>

                    <div>

                        <p>Average Default Probability</p>

                        <h2>
                            {historyStatistics &&
                                historyStatistics.average_default_probability !== null
                                ? `${formatNumber(historyStatistics.average_default_probability, 2)}%`
                                : '...'
                            }
                        </h2>

                        <small>Across all applications</small>

                    </div>

                </div>


                {/* LOW RISK */}

                <div className="history-summary-card">

                    <div className="history-summary-icon">
                        ↓
                    </div>

                    <div>

                        <p>Low Risk</p>

                        <h2>
                            {historyStatistics
                                ? formatNumber(historyStatistics.low_risk_count)
                                : '...'
                            }
                        </h2>

                        <small>Default probability below 20%</small>

                    </div>

                </div>


                {/* MODERATE RISK */}

                <div className="history-summary-card">

                    <div className="history-summary-icon">
                        ◈
                    </div>

                    <div>

                        <p>Moderate Risk</p>

                        <h2>
                            {historyStatistics
                                ? formatNumber(historyStatistics.moderate_risk_count)
                                : '...'
                            }
                        </h2>

                        <small>Default probability 20% – 39.99%</small>

                    </div>

                </div>


                {/* HIGH RISK */}

                <div className="history-summary-card">

                    <div className="history-summary-icon">
                        ↑
                    </div>

                    <div>

                        <p>High Risk</p>

                        <h2>
                            {historyStatistics
                                ? formatNumber(historyStatistics.high_risk_count)
                                : '...'
                            }
                        </h2>

                        <small>Default probability 40% and above</small>

                    </div>

                </div>

            </div>


            {/* STATISTICS ERROR */}

            {statisticsError && (

                <p className="history-error">
                    Portfolio statistics: {statisticsError}
                </p>

            )}


            {/* APPLICATION RECORDS */}

            <div className="history-records-section">


                {/* SECTION HEADING */}

                <div className="history-section-heading">

                    <div>

                        <h2>Loan Application Records</h2>

                        <p>
                            Application records retrieved directly from the database.
                        </p>

                    </div>

                    <span className="history-record-count">
                        {totalApplications} Records
                    </span>

                </div>


                {/* SEARCH AND FILTER CONTROLS */}

                <div className="history-filter-controls">

                    <div className="history-search-box">

                        <label htmlFor="application-search">
                            Search Application ID
                        </label>

                        <input
                            id="application-search"
                            type="text"
                            placeholder="Enter application ID..."
                            value={searchTerm}
                            onChange={handleSearchChange}
                        />

                    </div>


                    <div className="history-probability-filter">

                        <label htmlFor="probability-filter">
                            Default Probability
                        </label>

                        <select
                            id="probability-filter"
                            value={probabilityFilter}
                            onChange={handleProbabilityFilterChange}
                        >

                            <option value="all">All Probabilities</option>

                            <option value="below20">Below 20%</option>

                            <option value="20to40">20% – 39.99%</option>

                            <option value="40plus">40% and Above</option>

                        </select>

                    </div>


                    <button
                        className="history-reset-btn"
                        onClick={resetFilters}
                    >
                        Reset Filters
                    </button>

                </div>


                <p className="history-filter-note">
                    Search and probability filters are applied across all database records.
                </p>


                {/* LOADING */}

                {loading && (

                    <div className="history-message">

                        <p>Loading application records...</p>

                    </div>

                )}


                {/* ERROR */}

                {!loading && error && (

                    <div className="history-error">

                        {error}

                        <button
                            className="history-refresh-btn"
                            onClick={refreshHistory}
                        >
                            Try Again
                        </button>

                    </div>

                )}


                {/* EMPTY DATABASE OR NO MATCHES */}

                {!loading && !error && applications.length === 0 && (

                    <div className="history-message">

                        {totalApplications === 0 && (
                            <p>
                                No applications match your search or selected filter.
                            </p>
                        )}

                        <button
                            className="history-reset-btn"
                            onClick={resetFilters}
                        >
                            Clear Filters
                        </button>

                    </div>

                )}


                {/* APPLICATION TABLE */}

                {!loading && !error && applications.length > 0 && (

                    <div className="history-table-container">

                        <table className="history-table">

                            <thead>

                                <tr>

                                    <th>Application ID</th>

                                    <th>Loan Amount</th>

                                    <th>Annual Income</th>

                                    <th>FICO Score</th>

                                    <th>Default Probability</th>

                                    <th>Assessment Date</th>

                                    <th>Details</th>

                                </tr>

                            </thead>


                            <tbody>

                                {applications.map(application => (

                                    <Fragment key={application.application_id}>

                                        <tr>

                                            <td className="history-id">
                                                #{application.application_id}
                                            </td>

                                            <td>
                                                {formatCurrency(application.loan_amnt)}
                                            </td>

                                            <td>
                                                {formatCurrency(application.annual_inc)}
                                            </td>

                                            <td>
                                                {formatNumber(application.fico_score)}
                                            </td>

                                            <td>

                                                <span className="history-probability">

                                                    {formatNumber(
                                                        application.default_probability_percentage,
                                                        2
                                                    )}%

                                                </span>

                                            </td>

                                            <td>
                                                {formatDate(application.assessment_date)}
                                            </td>

                                            <td>

                                                <button
                                                    className="history-details-btn"
                                                    onClick={() => toggleApplicationDetails(
                                                        application.application_id
                                                    )}
                                                >

                                                    {expandedApplication === application.application_id
                                                        ? 'Hide Details'
                                                        : 'View Details'}

                                                </button>

                                            </td>

                                        </tr>


                                        {/* EXPANDED APPLICATION DETAILS */}

                                        {expandedApplication === application.application_id && (

                                            <tr>

                                                <td colSpan="7">

                                                    <div className="history-application-details">

                                                        <h3>
                                                            Application #{application.application_id} Details
                                                        </h3>


                                                        <div className="history-details-grid">

                                                            <div>
                                                                <span>Loan Amount</span>
                                                                <strong>
                                                                    {formatCurrency(application.loan_amnt)}
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Annual Income</span>
                                                                <strong>
                                                                    {formatCurrency(application.annual_inc)}
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Debt-to-Income Ratio</span>
                                                                <strong>
                                                                    {formatNumber(application.dti, 2)}%
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>FICO Score</span>
                                                                <strong>
                                                                    {formatNumber(application.fico_score)}
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Credit History</span>
                                                                <strong>
                                                                    {application.credit_history_months ?? '--'} months
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Employment Length</span>
                                                                <strong>
                                                                    {application.emp_length || '--'}
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Home Ownership</span>
                                                                <strong>
                                                                    {application.home_ownership || '--'}
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Verification Status</span>
                                                                <strong>
                                                                    {application.verification_status || '--'}
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Loan Purpose</span>
                                                                <strong>
                                                                    {application.purpose || '--'}
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Delinquencies</span>
                                                                <strong>
                                                                    {formatNumber(application.delinq_2yrs)}
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Recent Credit Inquiries</span>
                                                                <strong>
                                                                    {formatNumber(application.inq_last_6mths)}
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Public Records</span>
                                                                <strong>
                                                                    {formatNumber(application.pub_rec)}
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Open Accounts</span>
                                                                <strong>
                                                                    {formatNumber(application.open_acc)}
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Total Accounts</span>
                                                                <strong>
                                                                    {formatNumber(application.total_acc)}
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Revolving Balance</span>
                                                                <strong>
                                                                    {formatCurrency(application.revol_bal)}
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Revolving Utilisation</span>
                                                                <strong>
                                                                    {formatNumber(application.revol_util, 2)}%
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Original Default Probability</span>
                                                                <strong>
                                                                    {formatNumber(
                                                                        Number(application.original_default_probability) * 100,
                                                                        2
                                                                    )}%
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Calibrated Default Probability</span>
                                                                <strong>
                                                                    {formatNumber(
                                                                        application.default_probability_percentage,
                                                                        2
                                                                    )}%
                                                                </strong>
                                                            </div>

                                                            <div>
                                                                <span>Assessment Date</span>
                                                                <strong>
                                                                    {formatDate(application.assessment_date)}
                                                                </strong>
                                                            </div>

                                                        </div>

                                                    </div>

                                                </td>

                                            </tr>

                                        )}

                                    </Fragment>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}


                {/* PAGINATION */}

                {!loading && !error && totalApplications > 0 && (

                    <div className="history-pagination">

                        <p>
                            Showing {applications.length} of {totalApplications} matching applications
                        </p>


                        <div className="history-pagination-controls">

                            <span>
                                Page {currentPage} of {totalPages}
                            </span>


                            <button
                                onClick={() => {

                                    setCurrentPage(page => page - 1)

                                    setExpandedApplication(null)

                                }}
                                disabled={currentPage === 1 || loading}
                            >
                                Previous
                            </button>


                            <button
                                onClick={() => {

                                    setCurrentPage(page => page + 1)

                                    setExpandedApplication(null)

                                }}
                                disabled={currentPage >= totalPages || loading}
                            >
                                Next
                            </button>

                        </div>

                    </div>

                )}

            </div>


            {/* MODEL LIMITATION NOTICE */}

            <div className="history-disclaimer">

                <strong>Model information</strong>

                <p>
                    Default probabilities are generated using a model trained
                    on historical US LendingClub loan data. The model has not
                    been validated for Ghanaian borrowers and should not be
                    used as the sole basis for credit decisions.
                </p>

            </div>


        </div>

    )

}

export default ApplicationHistory
