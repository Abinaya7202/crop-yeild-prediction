import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios';



const Sidebar = ({ isOpen, onClose }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const isActive = (path) => location.pathname === path;


    const navItems = [
        { label: 'Dashboard', path: '/dashboard', icon: 'bi-speedometer2' },
        { label: 'Profile', path: '/dashboard/profile', icon: 'bi-person-circle' },
        { label: 'Supported Crops', path: '/dashboard/crops', icon: 'bi-flower1' },
        { label: 'Predictions', path: '/dashboard/predictions', icon: 'bi-graph-up-arrow' },
        { label: 'Market Prices', path: '/dashboard/prices', icon: 'bi-currency-exchange' },
        { label: 'Fertilizer', path: '/dashboard/fertilizer', icon: 'bi-droplet-fill' },
        { label: 'Irrigation', path: '/dashboard/irrigation', icon: 'bi-water' },
        { label: 'Disease Warning', path: '/dashboard/disease-warning', icon: 'bi-virus' },
        { label: 'Pest Warning', path: '/dashboard/pest-warning', icon: 'bi-bug' },
        { label: 'Reports', path: '/dashboard/reports', icon: 'bi-file-earmark-text' },
    ];

    const [user, setUser] = useState({
        name: 'Farmer',
        location: 'Delhi'
    });
    const [showLogoutModal, setShowLogoutModal] = useState(false);


    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await api.get('/auth/user');
                setUser({
                    name: res.data.name || 'Farmer',
                    location: res.data.location || 'Delhi'
                });
            } catch (err) {
                console.error("Error fetching user in sidebar", err);
            }
        };
        fetchUser();
    }, []);

    const handleLogoutClick = () => {
        setShowLogoutModal(true);
    };

    const confirmLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const cancelLogout = () => {
        setShowLogoutModal(false);
    };




    return (
        <>
            {/* Mobile Backdrop */}
            {isOpen && (
                <div
                    className="position-fixed top-0 start-0 w-100 h-100 d-md-none"
                    style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1040 }}
                    onClick={onClose}
                ></div>
            )}

            <div
                className={`d-flex flex-column flex-shrink-0 p-3 text-white bg-success sidebar-container transition-all ${isOpen ? 'sidebar-open' : 'sidebar-closed'}`}
                style={{
                    width: '280px',
                    minHeight: '100vh',
                    position: 'relative',
                    zIndex: 1041
                }}
            >
                <div className="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-white text-decoration-none">
                    <i className="bi bi-tree-fill fs-4 me-2"></i>
                    <span className="fs-4 fw-bold">CropYield</span>
                    {/* Close button for mobile */}
                    <button className="btn d-md-none ms-auto text-white shadow-none" onClick={onClose}>
                        <i className="bi bi-x-lg fs-4"></i>
                    </button>
                </div>
                <hr />


                <ul className="nav nav-pills flex-column mb-auto">
                    {navItems.map((item) => (
                        <li className="nav-item" key={item.path}>
                            <Link
                                to={item.path}
                                className={`sidebar-link ${isActive(item.path) ? 'active' : ''}`}
                            >
                                <i className={`bi ${item.icon} me-2`}></i>
                                {item.label}
                            </Link>

                        </li>
                    ))}
                </ul>
                <hr />
                <div className="border-top pt-3">
                    <div className="d-flex align-items-center mb-2">
                        <div className="rounded-circle bg-white bg-opacity-25 d-flex align-items-center justify-content-center me-2" style={{ width: 32, height: 32 }}>
                            <i className="bi bi-person-fill text-white"></i>
                        </div>
                        <strong>{user.name.split(' ')[0]}</strong>
                    </div>
                    <button onClick={handleLogoutClick} className="btn btn-outline-light btn-sm w-100 text-start">
                        <i className="bi bi-box-arrow-right me-2"></i>Sign out
                    </button>
                </div>

                {/* Logout Confirmation Modal */}
                {showLogoutModal && (
                    <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                        <div className="bg-white text-dark rounded-3 shadow-lg p-4" style={{ maxWidth: '400px', width: '90%' }}>
                            <h5 className="fw-bold mb-3">Confirm Logout</h5>
                            <p className="text-muted mb-4">Are you sure you want to sign out?</p>
                            <div className="d-flex justify-content-end gap-2">
                                <button onClick={cancelLogout} className="btn btn-light text-muted">Cancel</button>
                                <button onClick={confirmLogout} className="btn btn-danger">Sign Out</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default Sidebar;
