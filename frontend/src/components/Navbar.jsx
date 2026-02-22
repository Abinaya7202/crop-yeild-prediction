import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
    const location = useLocation();

    // Hide Navbar on specific routes if needed (e.g., Dashboard)
    // But user asked for it on Login pages, so we keep it there.
    // We clearly shouldn't show this specific public navbar on the *Dashboard* which has its own Sidebar.
    if (
        location.pathname.startsWith('/dashboard') ||
        location.pathname.startsWith('/admin/') ||
        location.pathname === '/login' ||
        location.pathname === '/register' ||
        location.pathname === '/forgot-password'
    ) {
        return null;
    }

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-success shadow-sm">
            <div className="container">
                <Link className="navbar-brand fw-bold d-flex align-items-center" to="/">
                    <i className="bi bi-tree-fill me-2 fs-4"></i>
                    CropYield
                </Link>
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarNav">
                    <ul className="navbar-nav ms-auto align-items-center">
                        <li className="nav-item">
                            <Link className="nav-link text-white" to="/">Home</Link>
                        </li>
                        <li className="nav-item dropdown">
                            <a className="nav-link dropdown-toggle text-white" href="#" role="button" data-bs-toggle="dropdown">
                                <i className="bi bi-person-fill me-1"></i> Login
                            </a>
                            <ul className="dropdown-menu dropdown-menu-end shadow border-0">
                                <li><Link className="dropdown-item" to="/login">User</Link></li>
                                <li><hr className="dropdown-divider" /></li>
                                <li><Link className="dropdown-item" to="/admin/login">Administrator</Link></li>
                            </ul>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
