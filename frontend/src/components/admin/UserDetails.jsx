import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const UserDetails = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [admin, setAdmin] = useState(null);
    const [showSidebar, setShowSidebar] = useState(false);
    const [editUser, setEditUser] = useState(null);
    const [viewUser, setViewUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        mobile: '',
        location: ''
    });
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [adminRes, usersRes] = await Promise.all([
                    api.get('/admin/dashboard'),
                    api.get('/admin/users')
                ]);
                setAdmin(adminRes.data.admin);
                setUsers(usersRes.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching data", err);
                if (err.response?.status === 401) {
                    navigate('/admin/login');
                }
            }
        };
        fetchData();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/admin/login');
    };

    const toggleSidebar = () => setShowSidebar(!showSidebar);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/admin/users/${id}`);
                setUsers(users.filter(user => user._id !== id));
            } catch (err) {
                alert('Failed to delete user');
            }
        }
    };

    const handleEditClick = (user) => {
        setEditUser(user._id);
        setFormData({
            name: user.name,
            email: user.email,
            mobile: user.mobile,
            location: user.location
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put(`/admin/users/${editUser}`, formData);
            setUsers(users.map(user => user._id === editUser ? res.data : user));
            setEditUser(null);
        } catch (err) {
            alert('Failed to update user');
        }
    };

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
                            className="nav-link text-white btn btn-link text-decoration-none text-start w-100"
                        >
                            <i className="bi bi-speedometer2 me-2"></i> Dashboard
                        </button>
                    </li>
                    <li>
                        <button
                            onClick={() => navigate('/admin/users')}
                            className="nav-link active bg-danger text-white btn btn-link text-decoration-none text-start w-100"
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
            <div className="flex-grow-1 p-3 p-md-4 overflow-auto w-100">
                <header className="mb-4 border-bottom pb-3 d-flex flex-column flex-md-row justify-content-between align-items-md-center">
                    <div className="d-flex align-items-center mb-3 mb-md-0">
                        <button className="btn btn-dark d-md-none me-3" onClick={toggleSidebar}>
                            <i className="bi bi-list fs-4"></i>
                        </button>
                        <h2 className="mb-0 fs-4 fs-md-2 text-success fw-bold">User Management</h2>
                    </div>
                    <div className="d-flex gap-2">
                        <div className="position-relative">
                            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                            <input
                                type="text"
                                className="form-control ps-5 rounded-pill shadow-sm"
                                placeholder="Search Name or Email..."
                                style={{ minWidth: '250px' }}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </header>

                <div className="card shadow-sm border-0">
                    <div className="card-body p-0">
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Mobile</th>
                                        <th>Location</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="5" className="text-center py-5 text-muted">
                                            <div className="spinner-border text-success" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                        </td></tr>
                                    ) : (users.filter(user =>
                                        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                        user.email.toLowerCase().includes(searchTerm.toLowerCase())
                                    )).length > 0 ? (users.filter(user =>
                                        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                        user.email.toLowerCase().includes(searchTerm.toLowerCase())
                                    )).map(user => (
                                        <tr key={user._id}>
                                            {editUser === user._id ? (
                                                <td colSpan="5">
                                                    <form onSubmit={handleUpdate} className="row g-2 p-2 align-items-center">
                                                        <div className="col-md-3">
                                                            <input type="text" className="form-control" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                                                        </div>
                                                        <div className="col-md-3">
                                                            <input type="email" className="form-control" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                                                        </div>
                                                        <div className="col-md-2">
                                                            <input type="text" className="form-control" value={formData.mobile} onChange={(e) => setFormData({ ...formData, mobile: e.target.value })} />
                                                        </div>
                                                        <div className="col-md-2">
                                                            <input type="text" className="form-control" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
                                                        </div>
                                                        <div className="col-md-2 d-flex gap-1">
                                                            <button type="submit" className="btn btn-sm btn-success">Save</button>
                                                            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setEditUser(null)}>Cancel</button>
                                                        </div>
                                                    </form>
                                                </td>
                                            ) : (
                                                <>
                                                    <td className="align-middle">
                                                        <div className="d-flex align-items-center">
                                                            {user.avatar ? (
                                                                <img src={user.avatar} alt="" className="rounded-circle me-2" style={{ width: 30, height: 30, objectFit: 'cover' }} />
                                                            ) : (
                                                                <div className="rounded-circle bg-success d-flex justify-content-center align-items-center me-2 text-white" style={{ width: 30, height: 30, fontSize: '0.8rem' }}>
                                                                    {user.name.charAt(0)}
                                                                </div>
                                                            )}
                                                            {user.name}
                                                        </div>
                                                    </td>
                                                    <td className="align-middle">{user.email}</td>
                                                    <td className="align-middle">{user.mobile || 'N/A'}</td>
                                                    <td className="align-middle">{user.location || 'N/A'}</td>
                                                    <td className="align-middle">
                                                        <button
                                                            className="btn btn-sm btn-outline-info me-2"
                                                            title="View Info"
                                                            data-bs-toggle="modal"
                                                            data-bs-target="#viewUserModal"
                                                            onClick={() => setViewUser(user)}
                                                        >
                                                            <i className="bi bi-eye"></i>
                                                        </button>
                                                        <button className="btn btn-sm btn-outline-primary me-2" title="Edit User" onClick={() => handleEditClick(user)}>
                                                            <i className="bi bi-pencil"></i>
                                                        </button>
                                                        <button className="btn btn-sm btn-outline-danger" title="Delete User" onClick={() => handleDelete(user._id)}>
                                                            <i className="bi bi-trash"></i>
                                                        </button>
                                                    </td>
                                                </>
                                            )}
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="5" className="text-center py-4 text-muted">No users found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* View User Modal */}
            <div className="modal fade" id="viewUserModal" tabIndex="-1" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content border-0 shadow-lg">
                        <div className="modal-header bg-success text-white border-0">
                            <h5 className="modal-title fw-bold">User Information</h5>
                            <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div className="modal-body p-4">
                            {viewUser && (
                                <div className="text-center">
                                    <div className="mb-4">
                                        {viewUser.avatar ? (
                                            <img src={viewUser.avatar} alt={viewUser.name} className="rounded-circle shadow" style={{ width: 100, height: 100, objectFit: 'cover' }} />
                                        ) : (
                                            <div className="rounded-circle bg-success d-flex justify-content-center align-items-center mx-auto text-white shadow" style={{ width: 100, height: 100, fontSize: '2.5rem' }}>
                                                {viewUser.name.charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                    <h4 className="fw-bold mb-1">{viewUser.name}</h4>
                                    <p className="text-muted mb-4">{viewUser.email}</p>

                                    <div className="row g-3 text-start">
                                        <div className="col-6">
                                            <label className="small text-muted d-block font-monospace">MOBILE</label>
                                            <span className="fw-bold">{viewUser.mobile}</span>
                                        </div>
                                        <div className="col-6">
                                            <label className="small text-muted d-block font-monospace">LOCATION</label>
                                            <span className="fw-bold">{viewUser.location}</span>
                                        </div>
                                        <div className="col-12 mt-3">
                                            <label className="small text-muted d-block font-monospace">PREFERRED CROPS</label>
                                            <div className="d-flex flex-wrap gap-1 mt-1">
                                                {viewUser.crops && viewUser.crops.length > 0 ? viewUser.crops.map((crop, idx) => (
                                                    <span key={idx} className="badge bg-light text-dark border">{crop}</span>
                                                )) : <span className="text-muted italic small">No crops specified</span>}
                                            </div>
                                        </div>
                                        <div className="col-12 mt-3">
                                            <label className="small text-muted d-block font-monospace">MEMBER SINCE</label>
                                            <span className="fw-bold">{new Date(viewUser.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer border-0">
                            <button type="button" className="btn btn-secondary px-4 rounded-pill" data-bs-dismiss="modal">Close</button>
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
                .font-monospace { font-size: 0.7rem; letter-spacing: 0.05rem; }
            `}</style>
        </div>
    );
};

export default UserDetails;
