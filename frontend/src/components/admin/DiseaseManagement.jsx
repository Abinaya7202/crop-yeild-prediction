import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const DiseaseManagement = () => {
    const [diseaseData, setDiseaseData] = useState([]);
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
        diseases: [{
            name: '',
            pathogen: '',
            type: 'Fungal',
            severity: 'Medium',
            possibility: '',
            riskLevel: 'Moderate',
            symptoms: [''],
            prevention: [''],
            tempRange: '',
            humidityRange: ''
        }]
    };

    const [formData, setFormData] = useState(initialFormState);

    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, [navigate]);

    const fetchData = async () => {
        try {
            const [adminRes, diseaseRes] = await Promise.all([
                api.get('/admin/dashboard'),
                api.get('/admin/diseases')
            ]);
            setAdmin(adminRes.data.admin);
            setDiseaseData(diseaseRes.data);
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

    const handleInputChange = (e, index = null, field = null, subfield = null, subIndex = null) => {
        const { name, value } = e.target;

        if (index !== null && field !== null) {
            const updatedDiseases = [...formData.diseases];

            if (subIndex !== null) {
                // symptoms or prevention arrays (array of strings)
                if (subfield !== null) {
                    updatedDiseases[index][field][subIndex][subfield] = value;
                } else {
                    updatedDiseases[index][field][subIndex] = value;
                }
            } else {
                updatedDiseases[index][field] = value;
            }

            setFormData({ ...formData, diseases: updatedDiseases });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const addDiseaseItem = () => {
        setFormData({
            ...formData,
            diseases: [...formData.diseases, {
                name: '', pathogen: '', type: 'Fungal', severity: 'Medium',
                possibility: '', riskLevel: 'Moderate', symptoms: [''],
                prevention: [''], tempRange: '', humidityRange: ''
            }]
        });
    };

    const removeDiseaseItem = (index) => {
        const updated = formData.diseases.filter((_, i) => i !== index);
        setFormData({ ...formData, diseases: updated });
    };

    const addSubItem = (index, field) => {
        const updatedDiseases = [...formData.diseases];
        updatedDiseases[index][field].push('');
        setFormData({ ...formData, diseases: updatedDiseases });
    };

    const removeSubItem = (index, field, subIndex) => {
        const updatedDiseases = [...formData.diseases];
        updatedDiseases[index][field] = updatedDiseases[index][field].filter((_, i) => i !== subIndex);
        setFormData({ ...formData, diseases: updatedDiseases });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editMode) {
                await api.put(`/admin/diseases/${selectedId}`, formData);
            } else {
                await api.post('/admin/diseases', formData);
            }
            setShowModal(false);
            setFormData(initialFormState);
            fetchData();
        } catch (err) {
            alert('Error saving disease data');
        }
    };

    const handleEdit = (data) => {
        setSelectedId(data._id);
        setFormData({
            crop: data.crop,
            diseases: data.diseases
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this disease record?')) {
            try {
                await api.delete(`/admin/diseases/${id}`);
                fetchData();
            } catch (err) {
                alert('Error deleting records');
            }
        }
    };

    // Filter Logic
    const filteredData = diseaseData.filter(item => {
        const searchMatch = item.crop.toLowerCase().includes(searchTerm.toLowerCase());
        const cropMatch = filterCrop === '' || item.crop === filterCrop;
        return searchMatch && cropMatch;
    });

    const uniqueCrops = [...new Set(diseaseData.map(i => i.crop))].sort();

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
                        <button onClick={() => navigate('/admin/irrigation')} className="nav-link text-white btn btn-link text-decoration-none text-start w-100">
                            <i className="bi bi-water me-2"></i> Irrigation
                        </button>
                    </li>
                    <li>
                        <button onClick={() => navigate('/admin/diseases')} className="nav-link active bg-danger text-white btn btn-link text-decoration-none text-start w-100">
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
                        <h2 className="mb-0 text-primary fw-bold">Disease Management</h2>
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
                                    <th>Total Diseases</th>
                                    <th>Risk Levels</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="4" className="text-center py-5">Loading...</td></tr>
                                ) : filteredData.length > 0 ? filteredData.map(item => (
                                    <tr key={item._id}>
                                        <td className="fw-bold text-capitalize">{item.crop}</td>
                                        <td>{item.diseases?.length || 0}</td>
                                        <td>
                                            {[...new Set(item.diseases.map(d => d.riskLevel))].map((risk, idx) => (
                                                <span key={idx} className={`badge ${risk === 'Critical' ? 'bg-danger' : risk === 'High' ? 'bg-warning text-dark' : 'bg-info text-dark'} me-1`}>{risk}</span>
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
                                    <tr><td colSpan="4" className="text-center py-5">No disease data found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Disease Editor Modal */}
            {showModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-scrollable">
                        <form className="modal-content border-0 shadow-lg" onSubmit={handleSubmit}>
                            <div className="modal-header bg-primary text-white">
                                <h5 className="modal-title fw-bold">{editMode ? 'Edit Disease Data' : 'Add New Disease Data'}</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <div className="mb-3">
                                    <label className="form-label fw-bold">Crop Name</label>
                                    <input type="text" name="crop" className="form-control" value={formData.crop} onChange={handleInputChange} required placeholder="e.g. Rice" readOnly={editMode} />
                                </div>

                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h6 className="mb-0 fw-bold">Diseases</h6>
                                    <button type="button" className="btn btn-sm btn-outline-success" onClick={addDiseaseItem}>+ Add Disease</button>
                                </div>

                                {formData.diseases.map((disease, idx) => (
                                    <div key={idx} className="card mb-4 border-0 shadow-sm bg-light">
                                        <div className="card-header bg-secondary text-white d-flex justify-content-between align-items-center">
                                            <span>Disease #{idx + 1}</span>
                                            <button type="button" className="btn btn-sm btn-danger" onClick={() => removeDiseaseItem(idx)}>&times;</button>
                                        </div>
                                        <div className="card-body">
                                            <div className="row g-3">
                                                <div className="col-md-6">
                                                    <label className="small fw-bold">Name</label>
                                                    <input type="text" className="form-control form-control-sm" value={disease.name} onChange={(e) => handleInputChange(e, idx, 'name')} required />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="small fw-bold">Pathogen</label>
                                                    <input type="text" className="form-control form-control-sm" value={disease.pathogen} onChange={(e) => handleInputChange(e, idx, 'pathogen')} />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="small fw-bold">Type</label>
                                                    <select className="form-select form-select-sm" value={disease.type} onChange={(e) => handleInputChange(e, idx, 'type')}>
                                                        <option value="Fungal">Fungal</option>
                                                        <option value="Bacterial">Bacterial</option>
                                                        <option value="Viral">Viral</option>
                                                        <option value="Oomycete">Oomycete</option>
                                                        <option value="Nematode">Nematode</option>
                                                    </select>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="small fw-bold">Severity</label>
                                                    <select className="form-select form-select-sm" value={disease.severity} onChange={(e) => handleInputChange(e, idx, 'severity')}>
                                                        <option value="Low">Low</option>
                                                        <option value="Medium">Medium</option>
                                                        <option value="High">High</option>
                                                    </select>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="small fw-bold">Risk Level</label>
                                                    <select className="form-select form-select-sm" value={disease.riskLevel} onChange={(e) => handleInputChange(e, idx, 'riskLevel')}>
                                                        <option value="Moderate">Moderate</option>
                                                        <option value="High">High</option>
                                                        <option value="Critical">Critical</option>
                                                    </select>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="small fw-bold">Possibility</label>
                                                    <input type="text" className="form-control form-control-sm" value={disease.possibility} onChange={(e) => handleInputChange(e, idx, 'possibility')} />
                                                </div>
                                                <div className="col-md-3">
                                                    <label className="small fw-bold">Temp Range</label>
                                                    <input type="text" className="form-control form-control-sm" value={disease.tempRange} onChange={(e) => handleInputChange(e, idx, 'tempRange')} placeholder="e.g. 25-30°C" />
                                                </div>
                                                <div className="col-md-3">
                                                    <label className="small fw-bold">Humidity Range</label>
                                                    <input type="text" className="form-control form-control-sm" value={disease.humidityRange} onChange={(e) => handleInputChange(e, idx, 'humidityRange')} placeholder="e.g. >80%" />
                                                </div>

                                                <div className="col-md-6">
                                                    <div className="d-flex justify-content-between mb-1">
                                                        <label className="small fw-bold">Symptoms</label>
                                                        <button type="button" className="btn btn-sm text-primary p-0" onClick={() => addSubItem(idx, 'symptoms')}>+ Add</button>
                                                    </div>
                                                    {disease.symptoms.map((s, sidx) => (
                                                        <div key={sidx} className="d-flex mb-1">
                                                            <input type="text" className="form-control form-control-sm me-1" value={s} onChange={(e) => handleInputChange(e, idx, 'symptoms', null, sidx)} />
                                                            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeSubItem(idx, 'symptoms', sidx)}>&times;</button>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="col-md-6">
                                                    <div className="d-flex justify-content-between mb-1">
                                                        <label className="small fw-bold">Prevention/Management</label>
                                                        <button type="button" className="btn btn-sm text-primary p-0" onClick={() => addSubItem(idx, 'prevention')}>+ Add</button>
                                                    </div>
                                                    {disease.prevention.map((p, pidx) => (
                                                        <div key={pidx} className="d-flex mb-1">
                                                            <input type="text" className="form-control form-control-sm me-1" value={p} onChange={(e) => handleInputChange(e, idx, 'prevention', null, pidx)} />
                                                            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeSubItem(idx, 'prevention', pidx)}>&times;</button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="modal-footer border-0">
                                <button type="button" className="btn btn-secondary px-4 rounded-pill" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary px-4 rounded-pill">Save Disease Data</button>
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

export default DiseaseManagement;
