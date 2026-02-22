import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const PriceManagement = () => {
    const [prices, setPrices] = useState([]);
    const [mandis, setMandis] = useState([]);
    const [loading, setLoading] = useState(true);
    const [admin, setAdmin] = useState(null);
    const [showSidebar, setShowSidebar] = useState(false);
    const [activeTab, setActiveTab] = useState('prices'); // 'prices' or 'mandis'

    const [searchTerm, setSearchTerm] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const [priceForm, setPriceForm] = useState({ crop: '', basePrice: '' });
    const [mandiForm, setMandiForm] = useState({ state: '', primaryMandi: '' });

    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, [navigate]);

    const fetchData = async () => {
        try {
            const [adminRes, priceRes, mandiRes] = await Promise.all([
                api.get('/admin/dashboard'),
                api.get('/admin/prices'),
                api.get('/admin/mandis')
            ]);
            setAdmin(adminRes.data.admin);
            setPrices(priceRes.data);
            setMandis(mandiRes.data);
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
            if (activeTab === 'prices') {
                if (editMode) {
                    await api.put(`/admin/prices/${selectedId}`, priceForm);
                } else {
                    await api.post('/admin/prices', priceForm);
                }
            } else {
                if (editMode) {
                    await api.put(`/admin/mandis/${selectedId}`, mandiForm);
                } else {
                    await api.post('/admin/mandis', mandiForm);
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
        if (activeTab === 'prices') {
            setPriceForm({ crop: item.crop, basePrice: item.basePrice });
        } else {
            setMandiForm({ state: item.state, primaryMandi: item.primaryMandi });
        }
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this record?')) {
            try {
                if (activeTab === 'prices') {
                    await api.delete(`/admin/prices/${id}`);
                } else {
                    await api.delete(`/admin/mandis/${id}`);
                }
                fetchData();
            } catch (err) {
                alert('Error deleting records');
            }
        }
    };

    const filteredPrices = prices.filter(p => p.crop.toLowerCase().includes(searchTerm.toLowerCase()));
    const filteredMandis = mandis.filter(m => m.state.toLowerCase().includes(searchTerm.toLowerCase()) || m.primaryMandi.toLowerCase().includes(searchTerm.toLowerCase()));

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
                        <button onClick={() => navigate('/admin/diseases')} className="nav-link text-white btn btn-link text-decoration-none text-start w-100">
                            <i className="bi bi-virus me-2"></i> Diseases
                        </button>
                    </li>
                    <li>
                        <button onClick={() => navigate('/admin/prices')} className="nav-link active bg-danger text-white btn btn-link text-decoration-none text-start w-100">
                            <i className="bi bi-currency-dollar me-2"></i> Price Management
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
                        <h2 className="mb-0 text-primary fw-bold">Market Price Management</h2>
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                        <div className="position-relative">
                            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                            <input
                                type="text"
                                className="form-control ps-5 rounded-pill shadow-sm"
                                placeholder={`Search ${activeTab === 'prices' ? 'Crop' : 'State/Mandi'}...`}
                                style={{ minWidth: '200px' }}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button className="btn btn-primary rounded-pill shadow-sm py-2 px-4" onClick={() => {
                            setEditMode(false);
                            setPriceForm({ crop: '', basePrice: '' });
                            setMandiForm({ state: '', primaryMandi: '' });
                            setShowModal(true);
                        }}>
                            <i className="bi bi-plus-lg me-2"></i> Add New {activeTab === 'prices' ? 'Price' : 'Mandi'}
                        </button>
                    </div>
                </header>

                <ul className="nav nav-tabs mb-4">
                    <li className="nav-item">
                        <button className={`nav-link ${activeTab === 'prices' ? 'active fw-bold' : ''}`} onClick={() => { setActiveTab('prices'); setSearchTerm(''); }}>Base Prices</button>
                    </li>
                    <li className="nav-item">
                        <button className={`nav-link ${activeTab === 'mandis' ? 'active fw-bold' : ''}`} onClick={() => { setActiveTab('mandis'); setSearchTerm(''); }}>State Mandis</button>
                    </li>
                </ul>

                <div className="card border-0 shadow-sm">
                    <div className="table-responsive">
                        {activeTab === 'prices' ? (
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>Crop</th>
                                        <th>Base Price (per quintal)</th>
                                        <th>Last Updated</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="4" className="text-center py-5">Loading...</td></tr>
                                    ) : filteredPrices.length > 0 ? filteredPrices.map(item => (
                                        <tr key={item._id}>
                                            <td className="fw-bold text-capitalize">{item.crop}</td>
                                            <td>₹{item.basePrice}</td>
                                            <td>{new Date(item.lastUpdated).toLocaleDateString()}</td>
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
                                        <tr><td colSpan="4" className="text-center py-5">No price records found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        ) : (
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>State</th>
                                        <th>Primary Mandi</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="3" className="text-center py-5">Loading...</td></tr>
                                    ) : filteredMandis.length > 0 ? filteredMandis.map(item => (
                                        <tr key={item._id}>
                                            <td className="fw-bold">{item.state}</td>
                                            <td>{item.primaryMandi}</td>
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
                                        <tr><td colSpan="3" className="text-center py-5">No mandi records found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            {/* Price/Mandi Editor Modal */}
            {showModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog">
                        <div className="modal-content border-0 shadow-lg">
                            <form onSubmit={handleSubmit}>
                                <div className="modal-header bg-primary text-white">
                                    <h5 className="modal-title fw-bold">
                                        {editMode ? 'Edit' : 'Add New'} {activeTab === 'prices' ? 'Base Price' : 'State Mandi'}
                                    </h5>
                                    <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
                                </div>
                                <div className="modal-body p-4">
                                    {activeTab === 'prices' ? (
                                        <>
                                            <div className="mb-3">
                                                <label className="form-label fw-bold">Crop Name</label>
                                                <input type="text" className="form-control" value={priceForm.crop} onChange={(e) => setPriceForm({ ...priceForm, crop: e.target.value })} required placeholder="e.g. Rice" readOnly={editMode} />
                                            </div>
                                            <div className="mb-3">
                                                <label className="form-label fw-bold">Base Price (₹ per quintal)</label>
                                                <input type="number" className="form-control" value={priceForm.basePrice} onChange={(e) => setPriceForm({ ...priceForm, basePrice: e.target.value })} required placeholder="e.g. 2100" />
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="mb-3">
                                                <label className="form-label fw-bold">State Name</label>
                                                <input type="text" className="form-control" value={mandiForm.state} onChange={(e) => setMandiForm({ ...mandiForm, state: e.target.value })} required placeholder="e.g. Maharashtra" readOnly={editMode} />
                                            </div>
                                            <div className="mb-3">
                                                <label className="form-label fw-bold">Primary Mandi / Market</label>
                                                <input type="text" className="form-control" value={mandiForm.primaryMandi} onChange={(e) => setMandiForm({ ...mandiForm, primaryMandi: e.target.value })} required placeholder="e.g. Nasik" />
                                            </div>
                                        </>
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
            `}</style>
        </div>
    );
};

export default PriceManagement;
