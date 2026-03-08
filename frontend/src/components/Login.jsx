import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const Login = () => {
    const [formData, setFormData] = useState({
        identifier: '',
        password: '',
        rememberMe: false
    });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const validate = () => {
        let tempErrors = {};
        if (!formData.identifier) tempErrors.identifier = "Email or Mobile Number is required";
        if (!formData.password) tempErrors.password = "Password is required";

        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (validate()) {
            setIsLoading(true);
            try {
                const res = await api.post('/auth/login', {
                    identifier: formData.identifier,
                    password: formData.password
                });

                // Store token
                localStorage.setItem('token', res.data.token);

                setIsLoading(false);
                navigate('/dashboard');
            } catch (err) {
                setIsLoading(false);
                if (err.response && err.response.data && err.response.data.msg) {
                    setErrors({ auth: err.response.data.msg });
                } else {
                    setErrors({ auth: 'Login failed. Please check your credentials.' });
                }
            }
        }
    };

    return (
        <div className="container mt-4 mb-5" style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div className="mb-4">
                <Link to="/" className="btn btn-outline-success rounded-pill px-4 shadow-sm">
                    <i className="bi bi-house-door me-2"></i>Home
                </Link>
            </div>
            <div className="row justify-content-center w-100">
                <div className="col-md-5 col-lg-4">
                    <div className="card shadow-lg border-0 rounded-lg">
                        <div className="card-header bg-success text-white text-center py-4">
                            <h3 className="mb-0"><i className="bi bi-box-arrow-in-right me-2"></i>Login</h3>
                        </div>
                        <div className="card-body p-4 bg-light-green">
                            {errors.auth && <div className="alert alert-danger">{errors.auth}</div>}

                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label fw-bold">Email or Mobile</label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-white border-end-0"><i className="bi bi-person text-success"></i></span>
                                        <input
                                            type="text"
                                            className={`form-control border-start-0 ${errors.identifier ? 'is-invalid' : ''}`}
                                            name="identifier"
                                            value={formData.identifier}
                                            onChange={handleChange}
                                            placeholder="Enter email or mobile"
                                        />
                                    </div>
                                    {errors.identifier && <div className="text-danger small mt-1">{errors.identifier}</div>}
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-bold">Password</label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-white border-end-0"><i className="bi bi-lock text-success"></i></span>
                                        <input
                                            type="password"
                                            className={`form-control border-start-0 ${errors.password ? 'is-invalid' : ''}`}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="Enter password"
                                        />
                                    </div>
                                    {errors.password && <div className="text-danger small mt-1">{errors.password}</div>}
                                </div>

                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            name="rememberMe"
                                            id="rememberMe"
                                            checked={formData.rememberMe}
                                            onChange={handleChange}
                                        />
                                        <label className="form-check-label small" htmlFor="rememberMe">
                                            Remember Me
                                        </label>
                                    </div>
                                    {/* <Link to="/forgot-password" state={{ email: formData.identifier }} className="small text-decoration-none text-success fw-bold">Forgot Password?</Link> */}
                                </div>

                                <div className="d-grid gap-2">
                                    <button type="submit" className="btn btn-success shadow-sm" disabled={isLoading}>
                                        {isLoading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                Logging in...
                                            </>
                                        ) : (
                                            'Login'
                                        )}
                                    </button>
                                </div>

                                <div className="text-center mt-4">
                                    <p className="small mb-0">Don't have an account? <Link to="/register" className="text-success fw-bold text-decoration-none">Register here</Link></p>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
