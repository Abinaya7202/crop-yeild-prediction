import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/axios';

const ForgotPassword = () => {
    const location = useLocation();
    const [identifier, setIdentifier] = useState(location.state?.email || '');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Sync identifier if state changes (optional but good for consistency)
    useEffect(() => {
        if (location.state?.email && !identifier) {
            setIdentifier(location.state.email);
        }
    }, [location.state, identifier]);

    const handleRequestOtp = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!identifier) {
            setError('Please enter your registered email address.');
            return;
        }

        setIsLoading(true);

        try {
            const res = await api.post('/auth/forgot-password', { identifier });
            setSuccess(res.data.msg.replace('mobile number', 'email address'));
            setStep(2);
            setIsLoading(false);
        } catch (err) {
            setIsLoading(false);
            if (err.response && err.response.data && err.response.data.msg) {
                setError(err.response.data.msg);
            } else {
                setError('Failed to send OTP. Please try again.');
            }
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!otp) {
            setError('Please enter the 6-digit OTP.');
            return;
        }

        if (otp.length !== 6) {
            setError('OTP must be 6 digits.');
            return;
        }

        setIsLoading(true);

        try {
            const res = await api.post('/verify-otp', { identifier, otp });
            setSuccess(res.data.msg);
            setStep(3);
            setIsLoading(false);
        } catch (err) {
            setIsLoading(false);
            if (err.response && err.response.data && err.response.data.msg) {
                setError(err.response.data.msg);
            } else {
                setError('Invalid OTP. Please check and try again.');
            }
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!newPassword || !confirmPassword) {
            setError('Please fill in both password fields.');
            return;
        }

        if (newPassword.length < 8) {
            setError('Password must be at least 8 characters long.');
            return;
        }

        if (!/[A-Z]/.test(newPassword)) {
            setError('Password must include at least one capital letter.');
            return;
        }

        if (!/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
            setError('Password must include at least one special character.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setIsLoading(true);

        try {
            const res = await api.post('/auth/reset-password', {
                identifier,
                otp,
                newPassword
            });
            setSuccess(res.data.msg);
            setIsLoading(false);
        } catch (err) {
            setIsLoading(false);
            if (err.response && err.response.data && err.response.data.msg) {
                setError(err.response.data.msg);
            } else {
                setError('Failed to reset password. Please try again.');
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
                            <h3 className="mb-0">
                                <i className="bi bi-key-fill me-2"></i>
                                {step === 1 ? 'Forgot Password' : step === 2 ? 'Verify OTP' : 'New Password'}
                            </h3>
                        </div>
                        <div className="card-body p-4 bg-light-green">

                            {success && !success.includes('successful') && (
                                <div className="alert alert-success text-center mb-4 small">
                                    <i className="bi bi-check-circle-fill me-2"></i>{success}
                                </div>
                            )}

                            {error && (
                                <div className="alert alert-danger text-center mb-4 small">
                                    <i className="bi bi-exclamation-triangle-fill me-2"></i>{error}
                                </div>
                            )}

                            {step === 1 && (
                                <form onSubmit={handleRequestOtp}>
                                    <p className="text-muted small text-center mb-4">
                                        Step 1: Enter your registered email address to receive a 6-digit OTP.
                                    </p>
                                    <div className="mb-3">
                                        <label className="form-label fw-bold">Email Address</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-white border-end-0"><i className="bi bi-envelope text-success"></i></span>
                                            <input
                                                type="email"
                                                className="form-control border-start-0"
                                                placeholder="Enter email address"
                                                value={identifier}
                                                onChange={(e) => setIdentifier(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="d-grid gap-2 mb-3">
                                        <button type="submit" className="btn btn-success shadow-sm" disabled={isLoading}>
                                            {isLoading ? <><span className="spinner-border spinner-border-sm me-2"></span>Sending...</> : 'Send OTP'}
                                        </button>
                                    </div>
                                    <div className="text-center">
                                        <Link to="/login" className="text-decoration-none text-success fw-bold small">Back to Login</Link>
                                    </div>
                                </form>
                            )}

                            {step === 2 && (
                                <form onSubmit={handleVerifyOtp}>
                                    <p className="text-muted small text-center mb-4">
                                        Step 2: Enter the 6-digit OTP sent to your email address.
                                    </p>
                                    <div className="mb-3">
                                        <label className="form-label fw-bold small">6-Digit OTP</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-white border-end-0"><i className="bi bi-shield-lock text-success"></i></span>
                                            <input
                                                type="text"
                                                className="form-control border-start-0 text-center fw-bold"
                                                placeholder="------"
                                                maxLength="6"
                                                style={{ letterSpacing: '0.5rem' }}
                                                value={otp}
                                                onChange={(e) => setOtp(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="d-grid gap-2 mb-3">
                                        <button type="submit" className="btn btn-success shadow-sm" disabled={isLoading}>
                                            {isLoading ? <><span className="spinner-border spinner-border-sm me-2"></span>Verifying...</> : 'Verify OTP'}
                                        </button>
                                        <button type="button" className="btn btn-link text-success small text-decoration-none" onClick={() => setStep(1)}>Back</button>
                                    </div>
                                </form>
                            )}

                            {step === 3 && !success.includes('successful') && (
                                <form onSubmit={handleResetPassword}>
                                    <p className="text-muted small text-center mb-4">
                                        Step 3: OTP verified. Please set your new password.
                                    </p>
                                    <div className="mb-3">
                                        <label className="form-label fw-bold small">New Password</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-white border-end-0"><i className="bi bi-lock text-success"></i></span>
                                            <input
                                                type="password"
                                                className="form-control border-start-0"
                                                placeholder="New Password"
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="mb-4">
                                        <label className="form-label fw-bold small">Confirm Password</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-white border-end-0"><i className="bi bi-check2-circle text-success"></i></span>
                                            <input
                                                type="password"
                                                className="form-control border-start-0"
                                                placeholder="Confirm Password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="d-grid gap-2">
                                        <button type="submit" className="btn btn-success shadow-sm" disabled={isLoading}>
                                            {isLoading ? <><span className="spinner-border spinner-border-sm me-2"></span>Resetting...</> : 'Reset Password'}
                                        </button>
                                        <button type="button" className="btn btn-link text-success small text-decoration-none" onClick={() => setStep(2)}>Back</button>
                                    </div>
                                </form>
                            )}

                            {success.includes('successful') && (
                                <div className="text-center py-4">
                                    <i className="bi bi-check-circle-fill display-4 text-success d-block mb-3"></i>
                                    <h5>Reset Complete!</h5>
                                    <p className="text-muted small">Your password has been changed. You can now login.</p>
                                    <Link to="/login" className="btn btn-success mt-3 w-100 shadow-sm">Login Now</Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
