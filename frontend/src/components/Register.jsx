import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        mobile: '',
        location: '',
        crop: '',
        password: '',
        confirmPassword: ''
    });

    const [errors, setErrors] = useState({});
    const [passwordStrength, setPasswordStrength] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [serverError, setServerError] = useState('');

    const crops = ['Rice', 'Wheat', 'Maize', 'Sugarcane', 'Cotton', 'Soybean', 'Other'];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });

        if (name === 'password') {
            checkPasswordStrength(value);
        }
    };

    const checkPasswordStrength = (password) => {
        if (password.length === 0) {
            setPasswordStrength('');
        } else if (password.length < 8 || !password.match(/[A-Z]/) || !password.match(/[!@#$%^&*(),.?":{}|<>]/)) {
            setPasswordStrength('Weak');
        } else if (password.match(/[a-z]/) && password.match(/[A-Z]/) && password.match(/[0-9]/) && password.match(/[!@#$%^&*(),.?":{}|<>]/) && password.length >= 10) {
            setPasswordStrength('Strong');
        } else {
            setPasswordStrength('Medium');
        }
    };

    const validate = () => {
        let tempErrors = {};
        if (!formData.fullName) tempErrors.fullName = "Full Name is required";
        if (!formData.email) {
            tempErrors.email = "Email is required";
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            tempErrors.email = "Email is invalid";
        }
        if (!formData.mobile) {
            tempErrors.mobile = "Mobile Number is required";
        } else if (!/^\d{10}$/.test(formData.mobile)) {
            tempErrors.mobile = "Mobile Number must be 10 digits";
        }
        if (!formData.location) tempErrors.location = "Location is required";
        if (!formData.crop) tempErrors.crop = "Please select a preferred crop";

        if (!formData.password) {
            tempErrors.password = "Password is required";
        } else {
            if (formData.password.length < 8) {
                tempErrors.password = "Password must be at least 8 characters long";
            } else if (!/[A-Z]/.test(formData.password)) {
                tempErrors.password = "Password must include at least one capital letter";
            } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
                tempErrors.password = "Password must include at least one special character";
            }
        }

        if (formData.password !== formData.confirmPassword) {
            tempErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setServerError('');
        if (validate()) {
            try {
                const payload = {
                    name: formData.fullName,
                    email: formData.email,
                    mobile: formData.mobile,
                    location: formData.location,
                    crops: [formData.crop], // Backend expects array
                    password: formData.password
                };

                const res = await api.post('/auth/register', payload);

                // On success, we can redirect or show success message
                // Storing token if we want to auto-login
                if (res.data.token) {
                    localStorage.setItem('token', res.data.token);
                }

                setIsSubmitted(true);
            } catch (err) {
                console.error(err);
                if (err.response && err.response.data && err.response.data.msg) {
                    setServerError(err.response.data.msg);
                } else {
                    setServerError('Registration failed. Please try again.');
                }
            }
        }
    };

    const getStrengthClass = () => {
        if (passwordStrength === 'Weak') return 'text-danger';
        if (passwordStrength === 'Medium') return 'text-warning';
        if (passwordStrength === 'Strong') return 'text-success';
        return '';
    };

    if (isSubmitted) {
        return (
            <div className="container mt-5">
                <div className="row justify-content-center">
                    <div className="col-md-6 text-center">
                        <div className="alert alert-success" role="alert">
                            <h4 className="alert-heading">Registration Successful!</h4>
                            <p>Welcome to the Crop Yield Prediction System.</p>
                            <hr />
                            <p className="mb-0">Please <Link to="/login" className="alert-link">login</Link> to continue.</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mt-4 mb-5">
            <div className="mb-4 text-center text-md-start">
                <Link to="/" className="btn btn-outline-success rounded-pill px-4 shadow-sm">
                    <i className="bi bi-house-door me-2"></i>Home
                </Link>
            </div>
            <div className="row justify-content-center">
                <div className="col-lg-8 col-md-10">
                    <div className="card shadow-lg border-0 rounded-lg">
                        <div className="card-header bg-success text-white text-center py-4">
                            <h3><i className="bi bi-person-plus-fill me-2"></i>Farmer Registration</h3>
                            <p className="mb-0">Join our community for better crop yields</p>
                        </div>
                        <div className="card-body p-5 bg-light-green">
                            {serverError && <div className="alert alert-danger">{serverError}</div>}
                            <form onSubmit={handleSubmit}>

                                <div className="mb-3">
                                    <label className="form-label fw-bold"><i className="bi bi-person me-2"></i>Full Name</label>
                                    <input
                                        type="text"
                                        className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        placeholder="Enter your full name"
                                    />
                                    {errors.fullName && <div className="invalid-feedback">{errors.fullName}</div>}
                                </div>

                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label fw-bold"><i className="bi bi-envelope me-2"></i>Email Address</label>
                                        <input
                                            type="email"
                                            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="name@example.com"
                                        />
                                        {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label fw-bold"><i className="bi bi-phone me-2"></i>Mobile Number</label>
                                        <input
                                            type="text"
                                            className={`form-control ${errors.mobile ? 'is-invalid' : ''}`}
                                            name="mobile"
                                            value={formData.mobile}
                                            onChange={handleChange}
                                            placeholder="10-digit number"
                                        />
                                        {errors.mobile && <div className="invalid-feedback">{errors.mobile}</div>}
                                    </div>
                                </div>

                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label fw-bold"><i className="bi bi-geo-alt me-2"></i>Location</label>
                                        <input
                                            type="text"
                                            className={`form-control ${errors.location ? 'is-invalid' : ''}`}
                                            name="location"
                                            value={formData.location}
                                            onChange={handleChange}
                                            placeholder="Village / District / State"
                                        />
                                        {errors.location && <div className="invalid-feedback">{errors.location}</div>}
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label fw-bold"><i className="bi bi-flower1 me-2"></i>Preferred Crop</label>
                                        <select
                                            className={`form-select ${errors.crop ? 'is-invalid' : ''}`}
                                            name="crop"
                                            value={formData.crop}
                                            onChange={handleChange}
                                        >
                                            <option value="">Select Crop</option>
                                            {crops.map(crop => <option key={crop} value={crop}>{crop}</option>)}
                                        </select>
                                        {errors.crop && <div className="invalid-feedback">{errors.crop}</div>}
                                    </div>
                                </div>

                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label fw-bold"><i className="bi bi-lock me-2"></i>Password</label>
                                        <input
                                            type="password"
                                            className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="Create password"
                                        />
                                        {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                                        {passwordStrength && (
                                            <div className={`form-text fw-bold ${getStrengthClass()}`}>
                                                Strength: {passwordStrength}
                                            </div>
                                        )}
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label fw-bold"><i className="bi bi-check2-circle me-2"></i>Confirm Password</label>
                                        <input
                                            type="password"
                                            className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                                            name="confirmPassword"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            placeholder="Confirm password"
                                        />
                                        {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
                                    </div>
                                </div>

                                <div className="d-grid gap-2 mt-4">
                                    <button type="submit" className="btn btn-success btn-lg shadow-sm">
                                        Register
                                    </button>
                                </div>

                                <div className="text-center mt-3">
                                    <p className="mb-0">Already have an account? <Link to="/login" className="text-success fw-bold text-decoration-none">Login</Link></p>
                                </div>

                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
