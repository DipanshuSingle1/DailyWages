import React from 'react';
import Sidebar from './Sidebar';
import '../styles/Dashboard.css';

const DashboardLayout = ({ children, role }) => {
    return (
        <div className="dashboard-layout">
            <Sidebar role={role} />
            <main className="main-content">
                {children}
            </main>
        </div>
    );
};

export default DashboardLayout;
