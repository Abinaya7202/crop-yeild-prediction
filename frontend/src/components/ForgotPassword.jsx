import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
    const [identifier, setIdentifier] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!identifier) {
            setError('Please enter your email or mobile number.');
            return;
        }

        setIsLoading(true);

        // Mock API call
        setTimeout(() => {
            setIsLoading(false);
            setSuccess('Password reset instructions have been sent successfully.');
        }, 1500);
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
                            <h3 className="mb-0"><i className="bi bi-key-fill me-2"></i>Forgot Password</h3>
                        </div>
                        <div className="card-body p-4 bg-light-green">

                            {success ? (
                                <div className="alert alert-success text-center">
                                    <i className="bi bi-check-circle-fill display-4 d-block mb-3"></i>
                                    <p>{success}</p>
                                    <Link to="/login" className="btn btn-outline-success mt-2">Back to Login</Link>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit}>
                                    <p className="text-muted small text-center mb-4">
                                        Enter your registered email address or mobile number and we'll send you a link to reset your password.
                                    </p>

                                    <div className="mb-3">
                                        <label className="form-label fw-bold">Email or Mobile</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-white border-end-0"><i className="bi bi-envelope text-success"></i></span>
                                            <input
                                                type="text"
                                                className={`form-control border-start-0 ${error ? 'is-invalid' : ''}`}
                                                placeholder="Enter email or mobile"
                                                value={identifier}
                                                onChange={(e) => setIdentifier(e.target.value)}
                                            />
                                        </div>
                                        {error && <div className="text-danger small mt-1">{error}</div>}
                                    </div>

                                    <div className="d-grid gap-2 mb-3">
                                        <button type="submit" className="btn btn-success shadow-sm" disabled={isLoading}>
                                            {isLoading ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                    Sending...
                                                </>
                                            ) : 'Send Reset Link / OTP'}
                                        </button>
                                    </div>

                                    <div className="text-center">
                                        <Link to="/login" className="text-decoration-none text-success fw-bold small">
                                            <i className="bi bi-arrow-left me-1"></i>Back to Login
                                        </Link>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
