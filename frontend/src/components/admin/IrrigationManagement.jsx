import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const IrrigationManagement = () => {
    const [irrigationData, setIrrigationData] = useState([]);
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
        totalWater: '',
        stages: [{ stage: '', days: '', water: '', frequency: '', critical: false, tips: '' }],
        tips: [''],
        seasons: { Kharif: '', Rabi: '', Zaid: '' }
    };

    const [formData, setFormData] = useState(initialFormState);

    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, [navigate]);

    const fetchData = async () => {
        try {
            const [adminRes, irrRes] = await Promise.all([
                api.get('/admin/dashboard'),
                api.get('/admin/irrigation')
            ]);
            setAdmin(adminRes.data.admin);
            setIrrigationData(irrRes.data);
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

    const handleInputChange = (e, section = null, index = null, field = null) => {
        const { name, value, type, checked } = e.target;

        if (section === 'stages') {
            const updated = [...formData.stages];
            updated[index][field] = type === 'checkbox' ? checked : value;
            setFormData({ ...formData, stages: updated });
        } else if (section === 'tips') {
            const updated = [...formData.tips];
            updated[index] = value;
            setFormData({ ...formData, tips: updated });
        } else if (section === 'seasons') {
            setFormData({
                ...formData,
                seasons: { ...formData.seasons, [name]: value }
            });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const addStage = () => {
        setFormData({
            ...formData,
            stages: [...formData.stages, { stage: '', days: '', water: '', frequency: '', critical: false, tips: '' }]
        });
    };

    const removeStage = (index) => {
        const updated = formData.stages.filter((_, i) => i !== index);
        setFormData({ ...formData, stages: updated });
    };

    const addTip = () => {
        setFormData({ ...formData, tips: [...formData.tips, ''] });
    };

    const removeTip = (index) => {
        const updated = formData.tips.filter((_, i) => i !== index);
        setFormData({ ...formData, tips: updated });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editMode) {
                await api.put(`/admin/irrigation/${selectedId}`, formData);
            } else {
                await api.post('/admin/irrigation', formData);
            }
            setShowModal(false);
            setFormData(initialFormState);
            fetchData();
        } catch (err) {
            alert('Error saving irrigation data');
        }
    };

    const handleEdit = (data) => {
        setSelectedId(data._id);
        setFormData({
            crop: data.crop,
            totalWater: data.totalWater,
            stages: data.stages.length > 0 ? data.stages : initialFormState.stages,
            tips: data.tips.length > 0 ? data.tips : initialFormState.tips,
            seasons: data.seasons || initialFormState.seasons
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this irrigation record?')) {
            try {
                await api.delete(`/admin/irrigation/${id}`);
                fetchData();
            } catch (err) {
                alert('Error deleting records');
            }
        }
    };

    // Filter Logic
    const filteredData = irrigationData.filter(item => {
        const searchMatch = item.crop.toLowerCase().includes(searchTerm.toLowerCase());
        const cropMatch = filterCrop === '' || item.crop === filterCrop;
        return searchMatch && cropMatch;
    });

    const uniqueCrops = [...new Set(irrigationData.map(i => i.crop))].sort();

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
                        <button onClick={() => navigate('/admin/pests')} className="nav-link text-white btn btn-link text-decoration-none text-start w-100">
                            <i className="bi bi-bug-fill me-2"></i> Pests
                        </button>
                    </li>
                    <li>
                        <button onClick={() => navigate('/admin/irrigation')} className="nav-link active bg-danger text-white btn btn-link text-decoration-none text-start w-100">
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
                        <h2 className="mb-0 text-primary fw-bold">Irrigation Management</h2>
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                        <div className="position-relative">
                            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                            <input
                                type="text"
                                className="form-control ps-5 rounded-pill shadow-sm"
                                placeholder="Search Crop..."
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
                        <button className="btn btn-primary rounded-pill shadow-sm py-2 px-4" onClick={() => { setEditMode(false); setFormData(initialFormState); setShowModal(true); }}>
                            <i className="bi bi-plus-lg me-2"></i> Add New Data
                        </button>
                    </div>
                </header>

                <div className="card border-0 shadow-sm">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>Crop</th>
                                    <th>Total Water Req.</th>
                                    <th>Critical Stages</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="4" className="text-center py-5">Loading...</td></tr>
                                ) : filteredData.length > 0 ? filteredData.map(item => (
                                    <tr key={item._id}>
                                        <td className="fw-bold text-capitalize">{item.crop}</td>
                                        <td>{item.totalWater}</td>
                                        <td>
                                            {item.stages.filter(s => s.critical).map((s, idx) => (
                                                <span key={idx} className="badge bg-warning text-dark me-1 small mb-1">{s.stage}</span>
                                            ))}
                                        </td>
                                        <td>
                                            <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(item)}>
                                                <i className="bi bi-pencil"></i>
                                            </button>
                                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(item._id)}>
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="4" className="text-center py-5">No irrigation data found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Irrigation Editor Modal */}
            {showModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-scrollable">
                        <form className="modal-content border-0 shadow-lg" onSubmit={handleSubmit}>
                            <div className="modal-header bg-primary text-white">
                                <h5 className="modal-title fw-bold">{editMode ? 'Edit Irrigation Plan' : 'Add New Irrigation Plan'}</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Crop Name</label>
                                        <input type="text" name="crop" className="form-control" value={formData.crop} onChange={handleInputChange} required placeholder="e.g. Rice" />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Total Water Requirement</label>
                                        <input type="text" name="totalWater" className="form-control" value={formData.totalWater} onChange={handleInputChange} required placeholder="e.g. 1200-1500 mm" />
                                    </div>

                                    <div className="col-12"><hr /><h6>Irrigation Stages</h6></div>
                                    {formData.stages.map((stage, index) => (
                                        <div key={index} className="col-12 border p-3 mb-2 rounded bg-light position-relative">
                                            <div className="row g-2">
                                                <div className="col-md-3">
                                                    <label className="small text-muted">Stage Name</label>
                                                    <input type="text" className="form-control form-control-sm" placeholder="Stage" value={stage.stage} onChange={(e) => handleInputChange(e, 'stages', index, 'stage')} />
                                                </div>
                                                <div className="col-md-2">
                                                    <label className="small text-muted">Days</label>
                                                    <input type="text" className="form-control form-control-sm" placeholder="e.g. 0-15" value={stage.days} onChange={(e) => handleInputChange(e, 'stages', index, 'days')} />
                                                </div>
                                                <div className="col-md-2">
                                                    <label className="small text-muted">Water</label>
                                                    <input type="text" className="form-control form-control-sm" placeholder="Depth" value={stage.water} onChange={(e) => handleInputChange(e, 'stages', index, 'water')} />
                                                </div>
                                                <div className="col-md-3">
                                                    <label className="small text-muted">Frequency</label>
                                                    <input type="text" className="form-control form-control-sm" placeholder="Frequency" value={stage.frequency} onChange={(e) => handleInputChange(e, 'stages', index, 'frequency')} />
                                                </div>
                                                <div className="col-md-2 d-flex align-items-end mb-1">
                                                    <div className="form-check">
                                                        <input className="form-check-input" type="checkbox" checked={stage.critical} onChange={(e) => handleInputChange(e, 'stages', index, 'critical')} id={`crit-${index}`} />
                                                        <label className="form-check-label small" htmlFor={`crit-${index}`}>Critical?</label>
                                                    </div>
                                                </div>
                                                <div className="col-12">
                                                    <input type="text" className="form-control form-control-sm mt-1" placeholder="Stage Tips" value={stage.tips} onChange={(e) => handleInputChange(e, 'stages', index, 'tips')} />
                                                </div>
                                            </div>
                                            <button type="button" className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1" onClick={() => removeStage(index)}>&times;</button>
                                        </div>
                                    ))}
                                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={addStage}>+ Add Growth Stage</button>

                                    <div className="col-12"><hr /><h6>Seasonal Recommendations</h6></div>
                                    <div className="col-md-4">
                                        <label className="small fw-bold">Kharif</label>
                                        <textarea name="Kharif" className="form-control form-control-sm" rows="2" value={formData.seasons.Kharif} onChange={(e) => handleInputChange(e, 'seasons')}></textarea>
                                    </div>
                                    <div className="col-md-4">
                                        <label className="small fw-bold">Rabi</label>
                                        <textarea name="Rabi" className="form-control form-control-sm" rows="2" value={formData.seasons.Rabi} onChange={(e) => handleInputChange(e, 'seasons')}></textarea>
                                    </div>
                                    <div className="col-md-4">
                                        <label className="small fw-bold">Zaid</label>
                                        <textarea name="Zaid" className="form-control form-control-sm" rows="2" value={formData.seasons.Zaid} onChange={(e) => handleInputChange(e, 'seasons')}></textarea>
                                    </div>

                                    <div className="col-12"><hr /><h6>Additional Tips</h6></div>
                                    {formData.tips.map((tip, index) => (
                                        <div key={index} className="d-flex mb-2">
                                            <input type="text" className="form-control form-control-sm me-2" value={tip} onChange={(e) => handleInputChange(e, 'tips', index)} placeholder="Expert tip..." />
                                            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeTip(index)}>&times;</button>
                                        </div>
                                    ))}
                                    <button type="button" className="btn btn-sm btn-outline-success" onClick={addTip}>+ Add General Tip</button>
                                </div>
                            </div>
                            <div className="modal-footer border-0">
                                <button type="button" className="btn btn-secondary px-4 rounded-pill" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary px-4 rounded-pill">Save Irrigation Data</button>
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

export default IrrigationManagement;
