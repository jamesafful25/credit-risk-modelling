

import { useLocation } from 'react-router-dom'

function Header() {

    const location = useLocation()

    const pageTitles = {
        '/dashboard': 'Overview Dashboard',
        '/loan-assessment': 'Loan Assessment',
        '/application-history': 'Application History',
        '/model-performance': 'Model Performance',
        '/risk-analytics': 'Risk Analytics'
    }

    const currentPage =
        pageTitles[location.pathname] || 'Overview Dashboard'

    return (

        <header className="top-header">

            {/* PAGE INFORMATION */}
            <div className="header-page-info">

                <p className="header-breadcrumb">
                    CREDISCOPE <span>/</span> WORKSPACE
                </p>

                <h1>{currentPage}</h1>

            </div>

            {/* USER PROFILE */}
            <div className="header-profile">

                <div className="header-profile-avatar">
                    CA
                </div>

                <div className="header-profile-info">

                    <strong>Credit Analyst</strong>

                    <span>Administrator</span>

                </div>

            </div>

        </header>

    )
}

export default Header
