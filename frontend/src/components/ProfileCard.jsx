import React from 'react';
import { Link } from 'react-router-dom';

const ProfileCard = ({ userData }) => {
    // Default or loading state
    const user = userData || {
        name: 'Loading...',
        email: '...',
        mobile: '...',
        location: '...',
        crops: []
    };

    // Ensure crops is an array (API might return it, but good to be safe)
    const crops = Array.isArray(user.crops) ? user.crops : [];


    return (
        <div className="card shadow-sm border-0">
            <div className="card-body text-center p-4">
                <div className="mb-3">
                    <div
                        className="rounded-circle bg-success bg-opacity-10 border border-3 border-success d-flex align-items-center justify-content-center mx-auto"
                        style={{ width: '120px', height: '120px' }}
                    >
                        <i className="bi bi-person-fill text-success" style={{ fontSize: '60px' }}></i>
                    </div>
                </div>
                <h3 className="card-title fw-bold mb-1">{user.name}</h3>
                <p className="text-muted mb-3"><i className="bi bi-geo-alt-fill text-success me-1"></i>{user.location}</p>

                <hr className="my-4" />

                <div className="text-start">
                    <div className="mb-3">
                        <label className="text-muted small fw-bold text-uppercase">Contact Info</label>
                        <div className="d-flex align-items-center mt-1">
                            <i className="bi bi-envelope text-success me-2"></i>
                            <span>{user.email}</span>
                        </div>
                        <div className="d-flex align-items-center mt-1">
                            <i className="bi bi-phone text-success me-2"></i>
                            <span>{user.mobile}</span>
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="text-muted small fw-bold text-uppercase">Farming Preferences</label>
                        <div className="mt-2">
                            {crops.length > 0 ? crops.map(crop => (
                                <span key={crop} className="badge bg-success bg-opacity-10 text-success border border-success me-2 px-3 py-2 rounded-pill">
                                    {crop}
                                </span>
                            )) : <span className="text-muted small">No crops selected</span>}
                        </div>
                    </div>
                </div>

                <div className="d-grid">
                    <Link to="/dashboard/profile" className="btn btn-outline-success">
                        <i className="bi bi-pencil-square me-2"></i>Edit Profile
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ProfileCard;
