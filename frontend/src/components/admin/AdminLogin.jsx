import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const AdminLogin = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await api.post('/admin/login', formData);
            localStorage.setItem('token', res.data.token);
            navigate('/admin/dashboard');
        } catch (err) {
            setError(err.response?.data?.msg || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container d-flex flex-column justify-content-center align-items-center vh-100 bg-light">
            <div className="mb-4" style={{ width: '100%', maxWidth: '400px' }}>
                <Link to="/" className="btn btn-outline-danger rounded-pill px-4 shadow-sm">
                    <i className="bi bi-house-door me-2"></i>Home
                </Link>
            </div>
            <div className="card shadow-lg p-4" style={{ width: '100%', maxWidth: '400px', borderTop: '5px solid #dc3545' }}>
                <div className="text-center mb-4">
                    <h2 className="fw-bold text-danger">Admin Login</h2>
                    <p className="text-secondary">Secure Access Area</p>
                </div>

                {error && <div className="alert alert-danger">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email"
                            className="form-control"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-control"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-danger w-100 py-2 fw-bold" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                {/* Registration disabled */}
                {/* <div className="text-center mt-3">
                    <p className="small">New Admin? <Link to="/admin/register" className="text-danger fw-bold">Register here</Link></p>
                </div> */}
            </div>
        </div>
    );
};

export default AdminLogin;
