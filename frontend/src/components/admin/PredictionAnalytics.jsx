import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const PredictionAnalytics = () => {
    const [predictions, setPredictions] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [admin, setAdmin] = useState(null);
    const [showSidebar, setShowSidebar] = useState(false);

    // Search and Filter States
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCrop, setFilterCrop] = useState('');
    const [filterState, setFilterState] = useState('');
    const [filterSeason, setFilterSeason] = useState('');

    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [adminRes, predRes] = await Promise.all([
                    api.get('/admin/dashboard'),
                    api.get('/admin/predictions')
                ]);
                setAdmin(adminRes.data.admin);
                setPredictions(predRes.data.predictions);
                setStats(predRes.data.stats);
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

    // Filter Logic
    const filteredPredictions = predictions.filter(pred => {
        const nameMatch = pred.user?.name?.toLowerCase().includes(searchTerm.toLowerCase());
        const cropMatch = pred.crop?.toLowerCase().includes(searchTerm.toLowerCase());
        const searchMatch = nameMatch || cropMatch;

        const cropFilterMatch = filterCrop === '' || pred.crop === filterCrop;
        const stateFilterMatch = filterState === '' || pred.state === filterState;
        const seasonFilterMatch = filterSeason === '' || pred.season === filterSeason;

        return searchMatch && cropFilterMatch && stateFilterMatch && seasonFilterMatch;
    });

    const uniqueCrops = [...new Set(predictions.map(p => p.crop))].sort();
    const uniqueStates = [...new Set(predictions.map(p => p.state))].sort();
    const uniqueSeasons = [...new Set(predictions.map(p => p.season))].sort();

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
                            className="nav-link text-white btn btn-link text-decoration-none text-start w-100"
                        >
                            <i className="bi bi-people me-2"></i> User Details
                        </button>
                    </li>
                    <li>
                        <button
                            onClick={() => navigate('/admin/predictions')}
                            className="nav-link active bg-danger text-white btn btn-link text-decoration-none text-start w-100"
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
                <header className="mb-4 border-bottom pb-2 d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center">
                        <button className="btn btn-dark d-md-none me-3" onClick={toggleSidebar}>
                            <i className="bi bi-list fs-4"></i>
                        </button>
                        <h2 className="mb-0 fs-4 fs-md-2 text-primary fw-bold">Prediction Analytics</h2>
                    </div>
                </header>

                {/* Overview Section */}
                <div className="row g-4 mb-4">
                    <div className="col-md-6">
                        <div className="card border-0 shadow-sm bg-primary text-white">
                            <div className="card-body p-4 d-flex align-items-center">
                                <div className="rounded-circle bg-white bg-opacity-25 p-3 me-3">
                                    <i className="bi bi-people fs-3"></i>
                                </div>
                                <div>
                                    <h6 className="mb-1 opacity-75">Users Making Predictions</h6>
                                    <h3 className="mb-0 fw-bold">{stats?.totalUsersPredicting || 0}</h3>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="card border-0 shadow-sm bg-success text-white">
                            <div className="card-body p-4 d-flex align-items-center">
                                <div className="rounded-circle bg-white bg-opacity-25 p-3 me-3">
                                    <i className="bi bi-file-earmark-bar-graph fs-3"></i>
                                </div>
                                <div>
                                    <h6 className="mb-1 opacity-75">Total Predictions Made</h6>
                                    <h3 className="mb-0 fw-bold">{stats?.totalPredictions || 0}</h3>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters Section */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body">
                        <div className="row g-3">
                            <div className="col-md-3">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search Name or Crop..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="col-md-3">
                                <select className="form-select" value={filterCrop} onChange={(e) => setFilterCrop(e.target.value)}>
                                    <option value="">All Crops</option>
                                    {uniqueCrops.map(crop => <option key={crop} value={crop}>{crop}</option>)}
                                </select>
                            </div>
                            <div className="col-md-3">
                                <select className="form-select" value={filterState} onChange={(e) => setFilterState(e.target.value)}>
                                    <option value="">All States</option>
                                    {uniqueStates.map(state => <option key={state} value={state}>{state}</option>)}
                                </select>
                            </div>
                            <div className="col-md-3">
                                <select className="form-select" value={filterSeason} onChange={(e) => setFilterSeason(e.target.value)}>
                                    <option value="">All Seasons</option>
                                    {uniqueSeasons.map(season => <option key={season} value={season}>{season}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div className="card shadow-sm border-0">
                    <div className="card-body p-0">
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>User</th>
                                        <th>Crop</th>
                                        <th>Location / Soil</th>
                                        <th>Season</th>
                                        <th>Parameters</th>
                                        <th>Result</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="7" className="text-center py-5 text-muted">Loading Analytics...</td></tr>
                                    ) : filteredPredictions.length > 0 ? filteredPredictions.map(pred => (
                                        <tr key={pred._id}>
                                            <td>
                                                <div className="fw-bold">{pred.user?.name || 'Unknown User'}</div>
                                                <small className="text-muted">{pred.user?.email || 'N/A'}</small>
                                            </td>
                                            <td><span className="badge bg-info text-dark">{pred.crop}</span></td>
                                            <td>
                                                <div>{pred.state}</div>
                                                <small className="text-muted">{pred.soilType || 'N/A'}</small>
                                            </td>
                                            <td>{pred.season}</td>
                                            <td>
                                                <div className="small">
                                                    <strong>Area:</strong> {pred.area} ha<br />
                                                    <strong>Rain:</strong> {pred.rainfall} mm<br />
                                                    <strong>Fert:</strong> {pred.fertilizer} kg
                                                </div>
                                            </td>
                                            <td>
                                                <span className="fw-bold text-success">{pred.yieldResult}</span>
                                                <div className="small text-muted">q/ha</div>
                                            </td>
                                            <td>
                                                <div className="small">{new Date(pred.createdAt).toLocaleDateString()}</div>
                                                <div className="text-muted small">{new Date(pred.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="7" className="text-center py-5 text-muted">No prediction records found</td></tr>
                                    )}
                                </tbody>
                            </table>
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
            `}</style>
        </div>
    );
};

export default PredictionAnalytics;
