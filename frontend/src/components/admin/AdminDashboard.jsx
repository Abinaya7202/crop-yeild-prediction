import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [admin, setAdmin] = useState(null);
    const [users, setUsers] = useState([]);
    const [showSidebar, setShowSidebar] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/admin/dashboard');
                setStats(res.data.stats);
                setAdmin(res.data.admin);
                setUsers(res.data.users || []);
            } catch (err) {
                console.error("Error fetching admin stats", err);
                if (err.response?.status === 401) {
                    navigate('/admin/login');
                }
            }
        };
        fetchStats();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/admin/login');
    };

    const toggleSidebar = () => setShowSidebar(!showSidebar);

    return (
        <div className="d-flex min-vh-100 bg-light position-relative">
            {/* Admin Sidebar Backdrop */}
            {showSidebar && (
                <div
                    className="position-fixed top-0 start-0 w-100 h-100 d-md-none"
                    style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1040 }}
                    onClick={toggleSidebar}
                ></div>
            )}

            {/* Admin Sidebar */}
            <div
                className={`d-flex flex-column flex-shrink-0 p-3 text-white bg-dark admin-sidebar-wrapper ${showSidebar ? 'show' : ''}`}
                style={{ width: '280px', transition: 'all 0.3s ease', zIndex: 1045 }}
            >
                <div className="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-white text-decoration-none">
                    <span className="fs-4 fw-bold text-danger">Admin Panel</span>
                    <button className="btn d-md-none ms-auto text-white shadow-none" onClick={toggleSidebar}>
                        <i className="bi bi-x-lg fs-4"></i>
                    </button>
                </div>
                <hr />
                <ul className="nav nav-pills flex-column mb-auto">
                    <li className="nav-item">
                        <button
                            onClick={() => navigate('/admin/dashboard')}
                            className="nav-link active bg-danger text-white btn btn-link text-decoration-none text-start w-100"
                        >
                            <i className="bi bi-speedometer2 me-2"></i> Dashboard
                        </button>
                    </li>
                    <li>
                        <button
                            onClick={() => navigate('/admin/users')}
                            className="nav-link text-white btn btn-link text-decoration-none text-start w-100"
                        >
                            <i className="bi bi-people me-2"></i> User Details
                        </button>
                    </li>
                    <li>
                        <button
                            onClick={() => navigate('/admin/predictions')}
                            className="nav-link text-white btn btn-link text-decoration-none text-start w-100"
                        >
                            <i className="bi bi-graph-up me-2"></i> Predictions
                        </button>
                    </li>
                    <li>
                        <button
                            onClick={() => navigate('/admin/crops')}
                            className="nav-link text-white btn btn-link text-decoration-none text-start w-100"
                        >
                            <i className="bi bi-flower1 me-2"></i> Crops
                        </button>
                    </li>
                    <li>
                        <button
                            onClick={() => navigate('/admin/fertilizers')}
                            className="nav-link text-white btn btn-link text-decoration-none text-start w-100"
                        >
                            <i className="bi bi-droplet-fill me-2"></i> Fertilizer
                        </button>
                    </li>
                    <li>
                        <button
                            onClick={() => navigate('/admin/pests')}
                            className="nav-link text-white btn btn-link text-decoration-none text-start w-100"
                        >
                            <i className="bi bi-bug-fill me-2"></i> Pests
                        </button>
                    </li>
                    <li>
                        <button
                            onClick={() => navigate('/admin/irrigation')}
                            className="nav-link text-white btn btn-link text-decoration-none text-start w-100"
                        >
                            <i className="bi bi-water me-2"></i> Irrigation
                        </button>
                    </li>
                    <li>
                        <button
                            onClick={() => navigate('/admin/diseases')}
                            className="nav-link text-white btn btn-link text-decoration-none text-start w-100"
                        >
                            <i className="bi bi-virus me-2"></i> Diseases
                        </button>
                    </li>
                    <li>
                        <button
                            onClick={() => navigate('/admin/prices')}
                            className="nav-link text-white btn btn-link text-decoration-none text-start w-100"
                        >
                            <i className="bi bi-currency-dollar me-2"></i> Price Management
                        </button>
                    </li>
                </ul>
                <hr />
                <div className="dropdown">
                    <a href="#" className="d-flex align-items-center text-white text-decoration-none dropdown-toggle" data-bs-toggle="dropdown" id="adminDropdown" aria-expanded="false">
                        <div className="rounded-circle bg-danger d-flex justify-content-center align-items-center me-2" style={{ width: 32, height: 32 }}>
                            {admin?.name?.charAt(0) || 'A'}
                        </div>
                        <strong>{admin?.name || 'Admin'}</strong>
                    </a>
                    <ul className="dropdown-menu dropdown-menu-dark text-small shadow" aria-labelledby="adminDropdown">
                        <li><button className="dropdown-item" onClick={handleLogout}>Sign out</button></li>
                    </ul>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-grow-1 p-3 p-md-4 overflow-auto w-100 admin-content-area">
                <header className="mb-4 border-bottom pb-2 d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center">
                        <button className="btn btn-dark d-md-none me-3" onClick={toggleSidebar}>
                            <i className="bi bi-list fs-4"></i>
                        </button>
                        <h2 className="mb-0 fs-4 fs-md-2">Admin Dashboard</h2>
                    </div>
                    <span className="text-muted d-none d-sm-inline">Welcome, {admin?.name}</span>
                </header>

                <div className="row g-4 mb-5 justify-content-center">
                    <div className="col-md-6 col-lg-4">
                        <div className="card text-white bg-success shadow-sm border-0 h-100">
                            <div className="card-body py-4 text-center">
                                <h5 className="card-title opacity-75 mb-3">System Status</h5>
                                <p className="card-text fs-5 fw-bold mb-0 text-white">All Systems Operational</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6 col-lg-4">
                        <div className="card text-white bg-primary shadow-sm border-0 h-100">
                            <div className="card-body py-4 text-center">
                                <h5 className="card-title opacity-75 mb-3">Total Predictions</h5>
                                <p className="card-text fs-1 fw-bold mb-0 text-white">{stats?.totalPredictions || 0}</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6 col-lg-4">
                        <div className="card text-white bg-info shadow-sm border-0 h-100">
                            <div className="card-body py-4 text-center">
                                <h5 className="card-title opacity-75 mb-3">Today's Predictions</h5>
                                <p className="card-text fs-1 fw-bold mb-0 text-white">{stats?.todayPredictions || 0}</p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6 col-lg-4">
                        <div className="card text-white bg-secondary shadow-sm border-0 h-100">
                            <div className="card-body py-4 text-center">
                                <h5 className="card-title opacity-75 mb-3">Yesterday's Predictions</h5>
                                <p className="card-text fs-1 fw-bold mb-0 text-white">{stats?.yesterdayPredictions || 0}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-12 text-center py-5">
                        <div className="text-muted">
                            <i className="bi bi-info-circle fs-1 mb-3 d-block"></i>
                            <p className="fs-5">User registration management has been disabled in the dashboard.</p>
                        </div>
                    </div>
                </div>
            </div>
            <style>{`
                @media (max-width: 767.98px) {
                    .admin-sidebar-wrapper {
                        position: fixed;
                        top: 0;
                        left: -280px;
                        height: 100vh;
                    }
                    .admin-sidebar-wrapper.show {
                        left: 0;
                    }
                }
                .admin-content-area {
                    scrollbar-width: none;
                    -ms-overflow-style: none;
                }
                .admin-content-area::-webkit-scrollbar {
                    display: none;
                }
                .admin-sidebar-wrapper {
                    scrollbar-width: none;
                    -ms-overflow-style: none;
                }
                .admin-sidebar-wrapper::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </div>
    );
};


export default AdminDashboard;
