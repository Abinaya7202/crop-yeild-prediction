import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const EditProfile = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        mobile: '',
        location: '',
        crops: '',
        avatar: null
    });
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(true);


    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await api.get('/auth/user');
                const user = res.data;
                setFormData({
                    name: user.name || '',
                    email: user.email || '',
                    mobile: user.mobile || '',
                    location: user.location || '',
                    crops: user.crops ? user.crops.join(', ') : '',
                    avatar: null // Avatar file to upload
                });
                if (user.avatar) {
                    setPreview(user.avatar);
                }
                setLoading(false);

            } catch (err) {
                console.error("Failed to fetch user", err);
                setLoading(false);
            }
        };
        fetchUser();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setFormData({ ...formData, avatar: file });

        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const data = new FormData();
        data.append('name', formData.name);
        data.append('email', formData.email);
        data.append('mobile', formData.mobile);
        data.append('location', formData.location);
        data.append('crops', formData.crops);
        if (formData.avatar) {
            data.append('avatar', formData.avatar);
        }

        try {
            await api.put('/auth/profile', data, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            alert("Profile updated successfully!");
            navigate('/dashboard');
        } catch (err) {
            console.error("Failed to update profile", err);
            alert("Failed to update profile. Please try again.");
        }
    };


    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-success" role="status"></div></div>;

    return (
        <div className="container-fluid">
            <div className="d-md-none mb-3 d-flex justify-content-between align-items-center">
                <h2 className="fw-bold text-success"><i className="bi bi-tree-fill me-2"></i>CropYield</h2>
                <button className="btn btn-outline-success"><i className="bi bi-list"></i></button>
            </div>

            <div className="row justify-content-center">
                <div className="col-lg-8">
                    <div className="card shadow-sm border-0">
                        <div className="card-header bg-white py-3 border-bottom-0">
                            <h4 className="card-title fw-bold mb-0 text-success"><i className="bi bi-person-lines-fill me-2"></i>Edit Profile</h4>
                        </div>
                        <div className="card-body p-4">
                            <form onSubmit={handleSubmit}>
                                <div className="text-center mb-4">
                                    <div className="position-relative d-inline-block">
                                        {preview ? (
                                            <img
                                                src={preview}
                                                alt="Profile"
                                                className="rounded-circle border border-3 border-success p-1"
                                                style={{ width: '120px', height: '120px', objectFit: 'cover' }}
                                            />
                                        ) : (
                                            <div
                                                className="rounded-circle bg-success bg-opacity-10 border border-3 border-success d-flex align-items-center justify-content-center mx-auto"
                                                style={{ width: '120px', height: '120px' }}
                                            >
                                                <i className="bi bi-person-fill text-success" style={{ fontSize: '60px' }}></i>
                                            </div>
                                        )}
                                        <label htmlFor="avatar-upload" className="btn btn-sm btn-success rounded-circle position-absolute bottom-0 end-0 mb-1 me-1 shadow-sm" style={{ cursor: 'pointer' }}>
                                            <i className="bi bi-camera-fill"></i>
                                        </label>
                                        <input
                                            id="avatar-upload"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileChange}
                                            style={{ display: 'none' }}
                                        />
                                    </div>
                                    <p className="text-muted small mt-2">Allowed: JPG, PNG. Max size: 2MB</p>
                                </div>

                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Full Name</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Email Address</label>
                                        <input
                                            type="email"
                                            className="form-control"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            disabled // Often email change requires extra verification
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Mobile Number</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="mobile"
                                            value={formData.mobile}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Location</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="location"
                                            value={formData.location}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label fw-bold">Preferred Crops</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="crops"
                                            value={formData.crops}
                                            onChange={handleChange}
                                            placeholder="E.g., Wheat, Maize (comma separated)"
                                        />
                                    </div>
                                </div>

                                <div className="d-flex justify-content-end gap-2 mt-4">
                                    <Link to="/dashboard" className="btn btn-outline-secondary">Cancel</Link>
                                    <button type="submit" className="btn btn-success px-4">Save Changes</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditProfile;
