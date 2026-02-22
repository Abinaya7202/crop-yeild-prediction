import React, { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import ProfileCard from './ProfileCard';
import WeatherWidget from './WeatherWidget';
import api from '../api/axios';

const DashboardHome = () => {
    const { toggleSidebar } = useOutletContext();
    const [stats, setStats] = useState({
        weather: { temp: '--', condition: 'Data unavailable' },
        predictions: { pending: 0, completed: 0, total: 0 },
        recentActivity: []
    });
    const [user, setUser] = useState({ name: 'User' });

    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = localStorage.getItem('token');

                if (!token) {
                    navigate('/login');
                    return;
                }

                const res = await api.get('/dashboard/stats');
                setStats(res.data);

                const userRes = await api.get('/auth/user');
                setUser(userRes.data);
            } catch (err) {
                console.error("Error fetching dashboard data:", err);
                if (err.response && err.response.status === 401) {
                    localStorage.removeItem('token');
                    navigate('/login');
                }
            }
        };

        fetchDashboardData();

        // Auto-refresh every 1 hour (3,600,000 ms)
        const interval = setInterval(fetchDashboardData, 3600000);

        return () => clearInterval(interval);
    }, [navigate]);

    return (
        <div className="container-fluid py-4">
            {/* Mobile Header (Placeholder for sidebar toggle) */}
            <div className="d-md-none mb-3 d-flex justify-content-between align-items-center px-2">
                <h2 className="fw-bold text-success mb-0"><i className="bi bi-tree-fill me-2"></i>CropYield</h2>
                <button className="btn btn-success" onClick={toggleSidebar}>
                    <i className="bi bi-list fs-4"></i>
                </button>
            </div>

            <div className="row g-4">
                {/* Left Column: User Profile */}
                <div className="col-lg-4 col-md-5">
                    <ProfileCard userData={user} />
                </div>

                {/* Right Column: Dashboard Stats / Quick Actions */}
                <div className="col-lg-8 col-md-7">
                    {/* Welcome Banner */}
                    <div className="alert alert-success border-0 shadow-sm d-flex align-items-center" role="alert">
                        <i className="bi bi-sun-fill fs-2 me-3 text-warning"></i>
                        <div>
                            <h4 className="alert-heading fw-bold mb-0">Good Morning, {user.name ? user.name.split(' ')[0] : 'Farmer'}!</h4>
                            <p className="mb-0">Here's what's happening faster on your farm today.</p>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="row g-3 mb-4">
                        <div className="col-md-6">
                            <WeatherWidget location={user.location} />
                        </div>
                        <div className="col-md-6">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body d-flex align-items-center">
                                    <div className="rounded-circle bg-warning bg-opacity-10 p-3 me-3">
                                        <i className="bi bi-graph-up-arrow text-warning fs-4"></i>
                                    </div>
                                    <div>
                                        <h6 className="card-subtitle text-muted mb-1">Total Predictions</h6>
                                        <h4 className="card-title fw-bold mb-0">{stats.predictions.total}</h4>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>



                </div>
            </div>

            <style jsx>{`

            `}</style>
        </div>
    );
};

export default DashboardHome;
