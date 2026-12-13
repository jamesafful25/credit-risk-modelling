
import { NavLink } from 'react-router-dom'


function Sidebar() {

    return (

        <aside className="sidebar">

            {/* BRAND */}

            <div className="brand">

                <h2>
                    Credi<span>Scope</span>
                </h2>

                <p>INTELLIGENCE PLATFORM</p>

            </div>


            {/* NAVIGATION */}

            <nav className="navigation">

                <p className="nav-heading">MAIN MENU</p>

                <NavLink
                    to="/dashboard"
                    className={({ isActive }) =>
                        isActive ? 'nav-link active' : 'nav-link'
                    }
                >
                    <span>◫</span>
                    Overview
                </NavLink>


                <NavLink
                    to="/loan-assessment"
                    className={({ isActive }) =>
                        isActive ? 'nav-link active' : 'nav-link'
                    }
                >
                    <span>＋</span>
                    Loan Assessment
                </NavLink>


                <NavLink
                    to="/application-history"
                    className={({ isActive }) =>
                        isActive ? 'nav-link active' : 'nav-link'
                    }
                >
                    <span>▤</span>
                    Application History
                </NavLink>


                <p className="nav-heading">ANALYTICS</p>


                <NavLink
                    to="/model-performance"
                    className={({ isActive }) =>
                        isActive ? 'nav-link active' : 'nav-link'
                    }
                >
                    <span>▥</span>
                    Model Performance
                </NavLink>


                <NavLink
                    to="/risk-analytics"
                    className={({ isActive }) =>
                        isActive ? 'nav-link active' : 'nav-link'
                    }
                >
                    <span>◉</span>
                    Risk Analytics
                </NavLink>

            </nav>


            {/* SIDEBAR FOOTER */}

            <div className="sidebar-footer">

                <p>Credit Risk Modelling</p>

                <small>Version 1.0.0</small>

            </div>

        </aside>

    )

}


export default Sidebar
