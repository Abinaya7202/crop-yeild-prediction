import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const CropManagement = () => {
    const [crops, setCrops] = useState([]);
    const [mappings, setMappings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [admin, setAdmin] = useState(null);
    const [showSidebar, setShowSidebar] = useState(false);
    const [activeTab, setActiveTab] = useState('crops'); // 'crops' or 'mappings'

    const [searchTerm, setSearchTerm] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const [cropForm, setCropForm] = useState({ name: '', emoji: '', color: '#ffffff', desc: '' });
    const [mappingForm, setMappingForm] = useState({ state: '', crops: [] });

    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, [navigate]);

    const fetchData = async () => {
        try {
            const [adminRes, cropRes, mapRes] = await Promise.all([
                api.get('/admin/dashboard'),
                api.get('/admin/crops'),
                api.get('/admin/mappings')
            ]);
            setAdmin(adminRes.data.admin);
            setCrops(cropRes.data);
            setMappings(mapRes.data);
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (activeTab === 'crops') {
                if (editMode) {
                    await api.put(`/admin/crops/${selectedId}`, cropForm);
                } else {
                    await api.post('/admin/crops', cropForm);
                }
            } else {
                if (editMode) {
                    await api.put(`/admin/mappings/${selectedId}`, mappingForm);
                } else {
                    await api.post('/admin/mappings', mappingForm);
                }
            }
            setShowModal(false);
            fetchData();
        } catch (err) {
            alert('Error saving data');
        }
    };

    const handleEdit = (item) => {
        setSelectedId(item._id);
        if (activeTab === 'crops') {
            setCropForm({ name: item.name, emoji: item.emoji || '', color: item.color || '#ffffff', desc: item.desc || '' });
        } else {
            setMappingForm({ state: item.state, crops: item.crops || [] });
        }
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            try {
                if (activeTab === 'crops') {
                    await api.delete(`/admin/crops/${id}`);
                } else {
                    await api.delete(`/admin/mappings/${id}`);
                }
                fetchData();
            } catch (err) {
                alert('Error deleting records');
            }
        }
    };

    const handleCropSelection = (cropName) => {
        const currentCrops = [...mappingForm.crops];
        if (currentCrops.includes(cropName)) {
            setMappingForm({ ...mappingForm, crops: currentCrops.filter(c => c !== cropName) });
        } else {
            setMappingForm({ ...mappingForm, crops: [...currentCrops, cropName] });
        }
    };

    const filteredCrops = crops.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const filteredMappings = mappings.filter(m => m.state.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="d-flex min-vh-100 bg-light position-relative">
            {/* Sidebar Backdrop */}
            {showSidebar && (
                <div
                    className="position-fixed top-0 start-0 w-100 h-100 d-md-none"
                    style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1040 }}
                    onClick={toggleSidebar}
                ></div>
            )}

            {/* Sidebar */}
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
                        <button onClick={() => navigate('/admin/crops')} className="nav-link active bg-danger text-white btn btn-link text-decoration-none text-start w-100">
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
                        <h2 className="mb-0 text-primary fw-bold">Crop & Mapping Management</h2>
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                        <div className="position-relative">
                            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                            <input
                                type="text"
                                className="form-control ps-5 rounded-pill shadow-sm"
                                placeholder={`Search ${activeTab === 'crops' ? 'Crop' : 'State'}...`}
                                style={{ minWidth: '200px' }}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button className="btn btn-primary rounded-pill shadow-sm py-2 px-4" onClick={() => {
                            setEditMode(false);
                            setCropForm({ name: '', emoji: '', color: '#ffffff', desc: '' });
                            setMappingForm({ state: '', crops: [] });
                            setShowModal(true);
                        }}>
                            <i className="bi bi-plus-lg me-2"></i> Add {activeTab === 'crops' ? 'Crop' : 'State'}
                        </button>
                    </div>
                </header>

                <ul className="nav nav-tabs mb-4">
                    <li className="nav-item">
                        <button className={`nav-link ${activeTab === 'crops' ? 'active fw-bold' : ''}`} onClick={() => { setActiveTab('crops'); setSearchTerm(''); }}>Supported Crops</button>
                    </li>
                    <li className="nav-item">
                        <button className={`nav-link ${activeTab === 'mappings' ? 'active fw-bold' : ''}`} onClick={() => { setActiveTab('mappings'); setSearchTerm(''); }}>State Mappings</button>
                    </li>
                </ul>

                <div className="card border-0 shadow-sm">
                    <div className="table-responsive">
                        {activeTab === 'crops' ? (
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>Emoji</th>
                                        <th>Crop Name</th>
                                        <th>Color</th>
                                        <th>Description</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="5" className="text-center py-5">Loading...</td></tr>
                                    ) : filteredCrops.length > 0 ? filteredCrops.map(item => (
                                        <tr key={item._id}>
                                            <td className="fs-3">{item.emoji}</td>
                                            <td className="fw-bold text-capitalize">{item.name}</td>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <div style={{ width: 20, height: 20, backgroundColor: item.color, border: '1px solid #ddd', marginRight: 8 }}></div>
                                                    {item.color}
                                                </div>
                                            </td>
                                            <td className="text-muted small">{item.desc}</td>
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
                                        <tr><td colSpan="5" className="text-center py-5">No crops found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        ) : (
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>State</th>
                                        <th>Supported Crops</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="3" className="text-center py-5">Loading...</td></tr>
                                    ) : filteredMappings.length > 0 ? filteredMappings.map(item => (
                                        <tr key={item._id}>
                                            <td className="fw-bold">{item.state}</td>
                                            <td>
                                                {item.crops?.map((c, idx) => (
                                                    <span key={idx} className="badge bg-info text-dark me-1 text-capitalize">{c}</span>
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
                                        <tr><td colSpan="3" className="text-center py-5">No mappings found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content border-0 shadow-lg">
                            <form onSubmit={handleSubmit}>
                                <div className="modal-header bg-primary text-white">
                                    <h5 className="modal-title fw-bold">
                                        {editMode ? 'Edit' : 'Add New'} {activeTab === 'crops' ? 'Crop' : 'State Mapping'}
                                    </h5>
                                    <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
                                </div>
                                <div className="modal-body p-4">
                                    {activeTab === 'crops' ? (
                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <label className="form-label fw-bold">Crop Name</label>
                                                <input type="text" className="form-control" value={cropForm.name} onChange={(e) => setCropForm({ ...cropForm, name: e.target.value })} required placeholder="e.g. rice" readOnly={editMode} />
                                            </div>
                                            <div className="col-md-3">
                                                <label className="form-label fw-bold">Emoji</label>
                                                <input type="text" className="form-control" value={cropForm.emoji} onChange={(e) => setCropForm({ ...cropForm, emoji: e.target.value })} placeholder="e.g. 🍚" />
                                            </div>
                                            <div className="col-md-3">
                                                <label className="form-label fw-bold">Theme Color</label>
                                                <input type="color" className="form-control form-control-color w-100" value={cropForm.color} onChange={(e) => setCropForm({ ...cropForm, color: e.target.value })} />
                                            </div>
                                            <div className="col-12">
                                                <label className="form-label fw-bold">Description</label>
                                                <textarea className="form-control" rows="3" value={cropForm.desc} onChange={(e) => setCropForm({ ...cropForm, desc: e.target.value })} placeholder="Brief description of the crop..."></textarea>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="row g-3">
                                            <div className="col-12">
                                                <label className="form-label fw-bold">State Name</label>
                                                <input type="text" className="form-control" value={mappingForm.state} onChange={(e) => setMappingForm({ ...mappingForm, state: e.target.value })} required placeholder="e.g. Maharashtra" readOnly={editMode} />
                                            </div>
                                            <div className="col-12">
                                                <label className="form-label fw-bold mb-3">Select Supported Crops</label>
                                                <div className="row g-2">
                                                    {crops.map(crop => (
                                                        <div key={crop.name} className="col-md-3 col-6">
                                                            <div
                                                                className={`p-2 border rounded cursor-pointer text-center text-capitalize ${mappingForm.crops.includes(crop.name) ? 'bg-primary text-white border-primary' : 'bg-white'}`}
                                                                onClick={() => handleCropSelection(crop.name)}
                                                                style={{ cursor: 'pointer' }}
                                                            >
                                                                {crop.emoji} {crop.name}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="modal-footer border-0">
                                    <button type="button" className="btn btn-secondary px-4 rounded-pill" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary px-4 rounded-pill">Save Changes</button>
                                </div>
                            </form>
                        </div>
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
                .cursor-pointer {
                    cursor: pointer;
                }
            `}</style>
        </div>
    );
};

export default CropManagement;
