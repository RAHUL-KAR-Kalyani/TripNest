import React from 'react'
import Dashboard from '../../pages/Dashboard';
import { useSelector } from 'react-redux';
import AdminDashboard from '../../pages/AdminDashboard';

const Home = () => {
    const { user } = useSelector((store) => store.auth);

    const role = user?.role?.toLowerCase();
    return (
        <div>
            {!user || role === 'visitor' ? (
                <Dashboard />
            ) : (
                <AdminDashboard />
            )}
        </div>
    )
}

export default Home