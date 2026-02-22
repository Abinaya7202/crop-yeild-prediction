import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const CropPrices = () => {
    const [prices, setPrices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterState, setFilterState] = useState('');

    useEffect(() => {
        const fetchPrices = async () => {
            try {
                const res = await api.get('/prices');
                setPrices(res.data);
            } catch (err) {
                console.error("Error fetching market prices", err);
            } finally {
                setLoading(false);
            }
        };
        fetchPrices();
        const interval = setInterval(fetchPrices, 30000); // Update every 30 seconds
        return () => clearInterval(interval);
    }, []);

    const filteredPrices = prices.filter(p =>
        (p.crop.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.market.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (filterState === '' || p.state === filterState)
    );

    const states = [...new Set(prices.map(p => p.state))].sort();

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
                <div className="spinner-grow text-success" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="container-fluid p-4">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4">
                <h2 className="text-success fw-bold mb-3 mb-md-0">
                    <i className="bi bi-currency-exchange me-2"></i>Realtime Market Prices
                </h2>
                <div className="badge bg-success bg-opacity-10 text-success p-2 px-3 border border-success border-opacity-25 rounded-pill">
                    <span className="spinner-grow spinner-grow-sm me-2" role="status"></span>
                    Live Updates
                </div>
            </div>

            <div className="row mb-4 g-3">
                <div className="col-md-8">
                    <div className="input-group shadow-sm">
                        <span className="input-group-text bg-white border-end-0 text-muted">
                            <i className="bi bi-search"></i>
                        </span>
                        <input
                            type="text"
                            className="form-control border-start-0 py-2"
                            placeholder="Search by crop or market..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="col-md-4">
                    <select
                        className="form-select shadow-sm py-2"
                        value={filterState}
                        onChange={(e) => setFilterState(e.target.value)}
                    >
                        <option value="">All States</option>
                        {states.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
            </div>

            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light">
                            <tr>
                                <th className="px-4 py-3 border-0">Commodity</th>
                                <th className="py-3 border-0">Mandi / Market</th>
                                <th className="py-3 border-0">State</th>
                                <th className="py-3 border-0">Price (₹/Q)</th>
                                <th className="py-3 border-0">Trend</th>
                                <th className="pe-4 py-3 border-0 text-end">Last Updated</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPrices.length > 0 ? (
                                filteredPrices.map((item, index) => (
                                    <tr key={index}>
                                        <td className="px-4 py-3">
                                            <div className="d-flex align-items-center">
                                                <div className="bg-success bg-opacity-10 text-success rounded-circle p-2 me-3" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <i className="bi bi-box-seam"></i>
                                                </div>
                                                <span className="fw-bold">{item.crop}</span>
                                            </div>
                                        </td>
                                        <td className="py-3 text-muted">{item.market}</td>
                                        <td className="py-3">
                                            <span className="badge bg-light text-dark fw-normal border">{item.state}</span>
                                        </td>
                                        <td className="py-3">
                                            <span className="fs-5 fw-bold text-dark">₹{item.price}</span>
                                        </td>
                                        <td className="py-3">
                                            {item.trend === 'up' && <span className="text-success"><i className="bi bi-arrow-up-circle-fill me-1"></i>Increasing</span>}
                                            {item.trend === 'down' && <span className="text-danger"><i className="bi bi-arrow-down-circle-fill me-1"></i>Decreasing</span>}
                                            {item.trend === 'stable' && <span className="text-muted"><i className="bi bi-dash-circle-fill me-1"></i>Stable</span>}
                                        </td>
                                        <td className="pe-4 py-3 text-end text-muted small">
                                            {new Date(item.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="text-center py-5">
                                        <i className="bi bi-info-circle fs-1 text-muted d-block mb-2"></i>
                                        No data found matching your filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-4 alert alert-info bg-opacity-10 border-info border-opacity-25 rounded-4 d-flex align-items-center">
                <i className="bi bi-info-circle-fill fs-4 me-3 text-info"></i>
                <div className="small">
                    <strong>Note:</strong> Prices shown are per quintal (100kg). Data is synchronized with Agmarknet 2.0 protocols for accurate livestock and agriculture market monitoring.
                </div>
            </div>
        </div>
    );
};

export default CropPrices;
