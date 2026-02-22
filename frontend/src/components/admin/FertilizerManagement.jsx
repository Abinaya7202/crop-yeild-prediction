import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const FertilizerManagement = () => {
    const [fertilizers, setFertilizers] = useState([]);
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
        npk: '',
        basal: { urea: '', dap: '', mop: '', perAcre: true },
        topDressing: [{ stage: '', fertilizer: '', tip: '' }],
        organic: '',
        micronutrients: '',
        tips: [''],
        soilSpecific: {
            alluvial: '',
            black: '',
            red: '',
            laterite: '',
            desert: '',
            mountain: ''
        }
    };

    const [formData, setFormData] = useState(initialFormState);

    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, [navigate]);

    const fetchData = async () => {
        try {
            const [adminRes, fertRes] = await Promise.all([
                api.get('/admin/dashboard'),
                api.get('/admin/fertilizers')
            ]);
            setAdmin(adminRes.data.admin);
            setFertilizers(fertRes.data);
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
        const { name, value } = e.target;

        if (section === 'basal') {
            setFormData({
                ...formData,
                basal: { ...formData.basal, [name]: value }
            });
        } else if (section === 'topDressing') {
            const updated = [...formData.topDressing];
            updated[index][field] = value;
            setFormData({ ...formData, topDressing: updated });
        } else if (section === 'tips') {
            const updated = [...formData.tips];
            updated[index] = value;
            setFormData({ ...formData, tips: updated });
        } else if (section === 'soilSpecific') {
            setFormData({
                ...formData,
                soilSpecific: { ...formData.soilSpecific, [name]: value }
            });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const addTopDressing = () => {
        setFormData({
            ...formData,
            topDressing: [...formData.topDressing, { stage: '', fertilizer: '', tip: '' }]
        });
    };

    const removeTopDressing = (index) => {
        const updated = formData.topDressing.filter((_, i) => i !== index);
        setFormData({ ...formData, topDressing: updated });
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
                await api.put(`/admin/fertilizers/${selectedId}`, formData);
            } else {
                await api.post('/admin/fertilizers', formData);
            }
            setShowModal(false);
            setFormData(initialFormState);
            fetchData();
        } catch (err) {
            alert('Error saving fertilizer data');
        }
    };

    const handleEdit = (fert) => {
        setSelectedId(fert._id);
        setFormData({
            crop: fert.crop,
            npk: fert.npk,
            basal: fert.basal || initialFormState.basal,
            topDressing: fert.topDressing.length > 0 ? fert.topDressing : initialFormState.topDressing,
            organic: fert.organic,
            micronutrients: fert.micronutrients,
            tips: fert.tips.length > 0 ? fert.tips : initialFormState.tips,
            soilSpecific: fert.soilSpecific || initialFormState.soilSpecific
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this fertilizer record?')) {
            try {
                await api.delete(`/admin/fertilizers/${id}`);
                fetchData();
            } catch (err) {
                alert('Error deleting records');
            }
        }
    };

    // Filter Logic
    const filteredFertilizers = fertilizers.filter(fert => {
        const searchMatch = fert.crop.toLowerCase().includes(searchTerm.toLowerCase());
        const cropMatch = filterCrop === '' || fert.crop === filterCrop;
        return searchMatch && cropMatch;
    });

    const uniqueCrops = [...new Set(fertilizers.map(f => f.crop))].sort();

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
                        <button onClick={() => navigate('/admin/fertilizers')} className="nav-link active bg-danger text-white btn btn-link text-decoration-none text-start w-100">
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
                        <h2 className="mb-0 text-success fw-bold">Fertilizer Management</h2>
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
                        <button className="btn btn-success rounded-pill shadow-sm py-2 px-4" onClick={() => { setEditMode(false); setFormData(initialFormState); setShowModal(true); }}>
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
                                    <th>NPK Ratio</th>
                                    <th>Basal Dose</th>
                                    <th>Organic</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="5" className="text-center py-5">Loading...</td></tr>
                                ) : filteredFertilizers.length > 0 ? filteredFertilizers.map(fert => (
                                    <tr key={fert._id}>
                                        <td className="fw-bold text-capitalize">{fert.crop}</td>
                                        <td>{fert.npk}</td>
                                        <td>
                                            <small>
                                                Urea: {fert.basal?.urea}, DAP: {fert.basal?.dap}
                                            </small>
                                        </td>
                                        <td>{fert.organic?.substring(0, 30)}...</td>
                                        <td>
                                            <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(fert)}>
                                                <i className="bi bi-pencil"></i>
                                            </button>
                                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(fert._id)}>
                                                <i className="bi bi-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="5" className="text-center py-5">No fertilizer data found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Bootstrap Modal - Manual Implementation since we need a large form */}
            {showModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-scrollable">
                        <form className="modal-content" onSubmit={handleSubmit}>
                            <div className="modal-header bg-success text-white">
                                <h5 className="modal-title">{editMode ? 'Edit Crop Fertilizer Data' : 'Add New Crop Fertilizer Data'}</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">Crop Name</label>
                                        <input type="text" name="crop" className="form-control" value={formData.crop} onChange={handleInputChange} required placeholder="e.g. Rice" />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold">NPK Ratio</label>
                                        <input type="text" name="npk" className="form-control" value={formData.npk} onChange={handleInputChange} required placeholder="120:60:60" />
                                    </div>

                                    <div className="col-12"><hr /><h6>Basal Dose (General)</h6></div>
                                    <div className="col-md-3">
                                        <label className="small">Urea</label>
                                        <input type="text" name="urea" className="form-control" value={formData.basal.urea} onChange={(e) => handleInputChange(e, 'basal')} />
                                    </div>
                                    <div className="col-md-3">
                                        <label className="small">DAP</label>
                                        <input type="text" name="dap" className="form-control" value={formData.basal.dap} onChange={(e) => handleInputChange(e, 'basal')} />
                                    </div>
                                    <div className="col-md-3">
                                        <label className="small">MOP</label>
                                        <input type="text" name="mop" className="form-control" value={formData.basal.mop} onChange={(e) => handleInputChange(e, 'basal')} />
                                    </div>
                                    <div className="col-md-3">
                                        <label className="small">Gypsum/SSP</label>
                                        <input type="text" name="gypsum" className="form-control" value={formData.basal.gypsum} onChange={(e) => handleInputChange(e, 'basal')} />
                                    </div>

                                    <div className="col-12"><hr /><h6>Top Dressing Stages</h6></div>
                                    {formData.topDressing.map((td, index) => (
                                        <div key={index} className="col-12 border p-2 mb-2 rounded bg-light position-relative">
                                            <div className="row g-2">
                                                <div className="col-md-4">
                                                    <input type="text" className="form-control form-control-sm" placeholder="Stage" value={td.stage} onChange={(e) => handleInputChange(e, 'topDressing', index, 'stage')} />
                                                </div>
                                                <div className="col-md-4">
                                                    <input type="text" className="form-control form-control-sm" placeholder="Fertilizer" value={td.fertilizer} onChange={(e) => handleInputChange(e, 'topDressing', index, 'fertilizer')} />
                                                </div>
                                                <div className="col-md-4">
                                                    <input type="text" className="form-control form-control-sm" placeholder="Tip" value={td.tip} onChange={(e) => handleInputChange(e, 'topDressing', index, 'tip')} />
                                                </div>
                                            </div>
                                            <button type="button" className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1" onClick={() => removeTopDressing(index)}>&times;</button>
                                        </div>
                                    ))}
                                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={addTopDressing}>+ Add Stage</button>

                                    <div className="col-md-6 mt-4">
                                        <label className="form-label fw-bold">Organic Matter</label>
                                        <textarea name="organic" className="form-control" rows="2" value={formData.organic} onChange={handleInputChange}></textarea>
                                    </div>
                                    <div className="col-md-6 mt-4">
                                        <label className="form-label fw-bold">Micronutrients</label>
                                        <textarea name="micronutrients" className="form-control" rows="2" value={formData.micronutrients} onChange={handleInputChange}></textarea>
                                    </div>

                                    <div className="col-12"><hr /><h6>Soil Specific Recommendations</h6></div>
                                    {Object.keys(formData.soilSpecific).map(soil => (
                                        <div key={soil} className="col-md-4">
                                            <label className="small text-capitalize">{soil}</label>
                                            <input type="text" name={soil} className="form-control form-control-sm" value={formData.soilSpecific[soil]} onChange={(e) => handleInputChange(e, 'soilSpecific')} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-success px-4">Save Data</button>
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

export default FertilizerManagement;
