
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'

import { Outlet } from 'react-router-dom'

import '../App.css'


function AppLayout() {

    return (

        <div className="dashboard">

            <Sidebar />

            <main className="main-content">

                <Header />

                <Outlet />

            </main>

        </div>

    )

}


export default AppLayout
