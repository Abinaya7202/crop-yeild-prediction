import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const PestManagement = () => {
    const [pests, setPests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [admin, setAdmin] = useState(null);
    const [showSidebar, setShowSidebar] = useState(false);

    // Search and Filter States
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCrop, setFilterCrop] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const initialFormState = {
        crop: '',
        name: '',
        type: '',
        severity: '',
        riskLevel: '',
        easySymptoms: '',
        damage: '',
        easyPrevention: '',
        control: '',
        season: ''
    };

    const [formData, setFormData] = useState(initialFormState);

    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, [navigate]);

    const fetchData = async () => {
        try {
            const [adminRes, pestRes] = await Promise.all([
                api.get('/admin/dashboard'),
                api.get('/admin/pests')
            ]);
            setAdmin(adminRes.data.admin);
            setPests(pestRes.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching data", err);
            if (err.response?.status === 401) {
                navigate('/admin/login');
            }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/admin/login');
    };

    const toggleSidebar = () => setShowSidebar(!showSidebar);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editMode) {
                await api.put(`/admin/pests/${selectedId}`, formData);
            } else {
                await api.post('/admin/pests', formData);
            }
            setShowModal(false);
            setFormData(initialFormState);
            fetchData();
        } catch (err) {
            alert('Error saving pest data');
        }
    };

    const handleEdit = (pest) => {
        setSelectedId(pest._id);
        setFormData({
            crop: pest.crop,
            name: pest.name,
            type: pest.type,
            severity: pest.severity,
            riskLevel: pest.riskLevel,
            easySymptoms: pest.easySymptoms,
            damage: pest.damage,
            easyPrevention: pest.easyPrevention,
            control: pest.control,
            season: pest.season
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this pest record?')) {
            try {
                await api.delete(`/admin/pests/${id}`);
                fetchData();
            } catch (err) {
                alert('Error deleting records');
            }
        }
    };

    // Filter Logic
    const filteredPests = pests.filter(pest => {
        const searchMatch = pest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            pest.crop.toLowerCase().includes(searchTerm.toLowerCase());
        const cropMatch = filterCrop === '' || pest.crop === filterCrop;
        return searchMatch && cropMatch;
    });

    const uniqueCrops = [...new Set(pests.map(p => p.crop))].sort();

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
                        <button onClick={() => navigate('/admin/dashboard')} className="nav-link text-white btn btn-link text-decoration-none text-start w-100">
                            <i className="bi bi-speedometer2 me-2"></i> Dashboard
                        </button>
                    </li>
                    <li>
                        <button onClick={() => navigate('/admin/users')} className="nav-link text-white btn btn-link text-decoration-none text-start w-100">
                            <i className="bi bi-people me-2"></i> User Details
                        </button>
                    </li>
                    <li>
                        <button onClick={() => navigate('/admin/predictions')} className="nav-link text-white btn btn-link text-decoration-none text-start w-100">
                            <i className="bi bi-graph-up me-2"></i> Predictions
                        </button>
                    </li>
                    <li>
                        <button onClick={() => navigate('/admin/crops')} className="nav-link text-white btn btn-link text-decoration-none text-start w-100">
                            <i className="bi bi-flower1 me-2"></i> Crops
                        </button>
                    </li>
                    <li>
                        <button onClick={() => navigate('/admin/fertilizers')} className="nav-link text-white btn btn-link text-decoration-none text-start w-100">
                            <i className="bi bi-droplet-fill me-2"></i> Fertilizer
                        </button>
                    </li>
                    <li>
                        <button onClick={() => navigate('/admin/pests')} className="nav-link active bg-danger text-white btn btn-link text-decoration-none text-start w-100">
                            <i className="bi bi-bug-fill me-2"></i> Pests
                        </button>
                    </li>
                    <li>
                        <button onClick={() => navigate('/admin/irrigation')} className="nav-link text-white btn btn-link text-decoration-none text-start w-100">
                            <i className="bi bi-water me-2"></i> Irrigation
                        </button>
                    </li>
                    <li>
                        <button onClick={() => navigate('/admin/diseases')} className="nav-link text-white btn btn-link text-decoration-none text-start w-100">
                            <i className="bi bi-virus me-2"></i> Diseases
                        </button>
                    </li>
                </ul>
                <hr />
                <div className="dropdown">
                    <a href="#" className="d-flex align-items-center text-white text-decoration-none dropdown-toggle" data-bs-toggle="dropdown" id="adminDropdown" aria-expanded="false">
                        <div className="rounded-circle bg-danger d-flex justify-content-center align-items-center me-2" style={{ width: 32, height: 32 }}>{admin?.name?.charAt(0) || 'A'}</div>
                        <strong>{admin?.name || 'Admin'}</strong>
                    </a>
                    <ul className="dropdown-menu dropdown-menu-dark text-small shadow" aria-labelledby="adminDropdown">
                        <li><button className="dropdown-item" onClick={handleLogout}>Sign out</button></li>
                    </ul>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-grow-1 p-3 p-md-4 overflow-auto w-100">
                <header className="mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center border-bottom pb-3">
                    <div className="d-flex align-items-center mb-3 mb-md-0">
                        <button className="btn btn-dark d-md-none me-3" onClick={toggleSidebar}>
                            <i className="bi bi-list fs-4"></i>
                        </button>
                        <h2 className="mb-0 text-danger fw-bold">Pest Management</h2>
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                        <div className="position-relative">
                            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                            <input
                                type="text"
                                className="form-control ps-5 rounded-pill shadow-sm"
                                placeholder="Search Pest or Crop..."
                                style={{ minWidth: '200px' }}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <select
                            className="form-select rounded-pill shadow-sm"
                            style={{ width: 'auto' }}
                            value={filterCrop}
                            onChange={(e) => setFilterCrop(e.target.value)}
                        >
                            <option value="">All Crops</option>
                            {uniqueCrops.map(crop => <option key={crop} value={crop}>{crop}</option>)}
                        </select>
                        <button className="btn btn-danger rounded-pill shadow-sm py-2 px-4 ml-md-2" onClick={() => { setEditMode(false); setFormData(initialFormState); setShowModal(true); }}>
                            <i className="bi bi-plus-lg me-2"></i> Add New Pest
                        </button>
                    </div>
                </header>

                <div className="card border-0 shadow-sm">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>Crop</th>
                                    <th>Pest Name</th>
                                    <th>Type</th>
                                    <th>Severity</th>
                                    <th>Risk Level</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="6" className="text-center py-5">Loading...</td></tr>
                                ) : filteredPests.length > 0 ? filteredPests.map(pest => (
                                    <tr key={pest._id}>
                                        <td className="fw-bold text-capitalize">{pest.crop}</td>
                                        <td>{pest.name}</td>
                                        <td>{pest.type}</td>
                                        <td>
                                            <span className={`badge ${pest.severity === 'High' ? 'bg-danger' : pest.severity === 'Medium' ? 'bg-warning text-dark' : 'bg-success'}`}>
                                                {pest.severity}
                                            </span>
                                        </td>
                                        <td>{pest.riskLevel}</td>
                                        <td>
                                            <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(pest)}>
                                                <i className="bi bi-pencil"></i>
                                            </button>
                                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(pest._id)}>
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="6" className="text-center py-5">No pest data found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Pest Editor Modal */}
            {showModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-scrollable">
                        <form className="modal-content border-0 shadow-lg" onSubmit={handleSubmit}>
                            <div className="modal-header bg-danger text-white">
                                <h5 className="modal-title fw-bold">{editMode ? 'Edit Pest Information' : 'Add New Pest Information'}</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Affected Crop</label>
                                        <input type="text" name="crop" className="form-control" value={formData.crop} onChange={handleInputChange} required placeholder="e.g. Rice" />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Pest Name</label>
                                        <input type="text" name="name" className="form-control" value={formData.name} onChange={handleInputChange} required placeholder="e.g. Brown Plant Hopper" />
                                    </div>

                                    <div className="col-md-4">
                                        <label className="form-label fw-bold text-muted small">Pest Type</label>
                                        <input type="text" name="type" className="form-control" value={formData.type} onChange={handleInputChange} placeholder="e.g. Sap Sucker" />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label fw-bold text-muted small">Severity</label>
                                        <select name="severity" className="form-select" value={formData.severity} onChange={handleInputChange}>
                                            <option value="">Select Severity</option>
                                            <option value="High">High</option>
                                            <option value="Medium">Medium</option>
                                            <option value="Low">Low</option>
                                        </select>
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label fw-bold text-muted small">Risk Level</label>
                                        <input type="text" name="riskLevel" className="form-control" value={formData.riskLevel} onChange={handleInputChange} placeholder="e.g. Critical" />
                                    </div>

                                    <div className="col-12"><hr /></div>

                                    <div className="col-12">
                                        <label className="form-label fw-bold">Symptoms (Simplified for Farmers)</label>
                                        <textarea name="easySymptoms" className="form-control" rows="2" value={formData.easySymptoms} onChange={handleInputChange} placeholder="What should the farmer look for?"></textarea>
                                    </div>

                                    <div className="col-12">
                                        <label className="form-label fw-bold">Damage Description</label>
                                        <textarea name="damage" className="form-control" rows="2" value={formData.damage} onChange={handleInputChange} placeholder="How much yield can be lost?"></textarea>
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Prevention Tips</label>
                                        <textarea name="easyPrevention" className="form-control" rows="3" value={formData.easyPrevention} onChange={handleInputChange} placeholder="Ways to avoid this pest..."></textarea>
                                    </div>

                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Control Measures</label>
                                        <textarea name="control" className="form-control" rows="3" value={formData.control} onChange={handleInputChange} placeholder="Chemicals or organic controls..."></textarea>
                                    </div>

                                    <div className="col-md-12">
                                        <label className="form-label fw-bold">Active Season</label>
                                        <input type="text" name="season" className="form-control" value={formData.season} onChange={handleInputChange} placeholder="e.g. Kharif (July-Oct)" />
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer border-0">
                                <button type="button" className="btn btn-secondary px-4 rounded-pill" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-danger px-4 rounded-pill">Save Pest Data</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .admin-sidebar-wrapper {
                    min-height: 100vh;
                }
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
            `}</style>
        </div>
    );
};

export default PestManagement;
