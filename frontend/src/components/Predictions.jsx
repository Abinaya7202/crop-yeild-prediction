import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const Predictions = () => {
    const [yieldData, setYieldData] = useState({
        area: '',
        rainfall: '',
        fertilizer: '',
        pesticide: '',
        crop: '',
        state: '',
        soil_type: '',
        season: ''
    });

    const [stateCropMap, setStateCropMap] = useState({});
    const [availableCrops, setAvailableCrops] = useState([]);
    const [availableSoils, setAvailableSoils] = useState([]);
    const [yieldResult, setYieldResult] = useState(null);
    const [loadingYield, setLoadingYield] = useState(false);
    const [error, setError] = useState('');

    const soilTypes = [
        "Alluvial",
        "Black",
        "Red and Yellow",
        "laterite",
        "Red",
        "Desert",
        "Mountain"
    ];

    const seasons = [
        "Kharif(monsoon)",
        "Rabi(winter)",
        "Zaid(summer)"

    ];

    const CROP_SOIL_MAP = {
        "rice": ["Alluvial", "Black", "laterite"],
        "wheat": ["Alluvial", "Black"],
        "maize": ["Alluvial", "Red", "Black"],
        "corn": ["Alluvial", "Red", "Black"],
        "cotton": ["Black", "Alluvial"],
        "sugarcane": ["Alluvial", "Black", "Red"],
        "groundnut": ["Red", "Alluvial", "Black"],
        "potato": ["Alluvial", "Red"],
        "onion": ["Alluvial", "Black", "Red"],
        "jowar": ["Black", "Red", "Alluvial"],
        "sunflower": ["Black", "Alluvial", "Red"],
        "tobacco": ["Red", "Alluvial", "Black"],
        "jute": ["Alluvial"],
        "barley": ["Alluvial", "Black"],
        "rapeseed": ["Alluvial"],
        "urad": ["Black", "Alluvial"],
        "millets": ["Red", "Black", "Alluvial"],
        "bajra": ["Red", "Black", "Alluvial"],
        "ragi": ["Red", "Black", "Alluvial"]
    };

    useEffect(() => {
        const fetchCrops = async () => {
            try {
                const res = await api.get('/crops');
                setStateCropMap(res.data.stateCropMap);
            } catch (err) {
                console.error("Error fetching crops mapping", err);
            }
        };
        fetchCrops();
    }, []);

    const handleYieldChange = (e) => {
        const { name, value } = e.target;
        setYieldData({ ...yieldData, [name]: value });

        if (name === 'state') {
            setAvailableCrops(stateCropMap[value] || []);
            setYieldData(prev => ({ ...prev, state: value, crop: '', soil_type: '' }));
            setAvailableSoils([]);
        }

        if (name === 'crop') {
            const suitableSoils = CROP_SOIL_MAP[value.toLowerCase()] || soilTypes;
            setAvailableSoils(suitableSoils);
            setYieldData(prev => ({ ...prev, crop: value, soil_type: '' }));
        }
    };

    const handleYieldSubmit = async () => {
        if (!yieldData.state || !yieldData.crop || !yieldData.soil_type || !yieldData.season ||
            !yieldData.area || !yieldData.rainfall || !yieldData.fertilizer || !yieldData.pesticide) {
            setError('Please fill all fields');
            return;
        }

        setLoadingYield(true);
        setError('');
        try {
            const res = await api.post('/predictions/yield', yieldData);
            setYieldResult(res.data);
        } catch (err) {
            setError('Failed to get yield prediction. Make sure ML service is running.');
            console.error(err);
        }
        setLoadingYield(false);
    };

    return (
        <>
            <style>{`
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes fadeIn {
                    from {
                        opacity: 0;
                    }
                    to {
                        opacity: 1;
                    }
                }

                @keyframes scaleIn {
                    from {
                        opacity: 0;
                        transform: scale(0.9);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1);
                    }
                }

                @keyframes shimmer {
                    0% {
                        background-position: -1000px 0;
                    }
                    100% {
                        background-position: 1000px 0;
                    }
                }

                @keyframes pulse {
                    0%, 100% {
                        opacity: 1;
                    }
                    50% {
                        opacity: 0.8;
                    }
                }

                @keyframes bounce {
                    0%, 100% {
                        transform: translateY(0);
                    }
                    50% {
                        transform: translateY(-10px);
                    }
                }

                .fade-in-up {
                    animation: fadeInUp 0.6s ease-out;
                }

                .fade-in {
                    animation: fadeIn 0.5s ease-out;
                }

                .scale-in {
                    animation: scaleIn 0.5s ease-out;
                }

                .prediction-container {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%);
                    position: relative;
                    overflow: hidden;
                }

                .prediction-container::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-image: 
                        radial-gradient(circle at 20% 50%, rgba(34, 197, 94, 0.1) 0%, transparent 50%),
                        radial-gradient(circle at 80% 80%, rgba(16, 185, 129, 0.1) 0%, transparent 50%);
                    pointer-events: none;
                }

                .main-card {
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(20px);
                    border-radius: 2rem;
                    border: 1px solid rgba(255, 255, 255, 0.8);
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
                    overflow: hidden;
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .main-card:hover {
                    box-shadow: 0 35px 60px -15px rgba(0, 0, 0, 0.2);
                    transform: translateY(-5px);
                }

                .card-header-custom {
                    background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
                    padding: 2rem;
                    position: relative;
                    overflow: hidden;
                }

                .card-header-custom::before {
                    content: '';
                    position: absolute;
                    top: -50%;
                    left: -50%;
                    width: 200%;
                    height: 200%;
                    background: linear-gradient(
                        45deg,
                        transparent 30%,
                        rgba(255, 255, 255, 0.1) 50%,
                        transparent 70%
                    );
                    animation: shimmer 3s infinite;
                }

                .form-control-custom, .form-select-custom {
                    border: 2px solid #e5e7eb;
                    border-radius: 0.75rem;
                    padding: 0.875rem 1rem;
                    font-size: 1rem;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    background: white;
                    width: 100%;
                }

                .form-control-custom:focus, .form-select-custom:focus {
                    border-color: #22c55e;
                    box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.1);
                    outline: none;
                    transform: translateY(-2px);
                }

                .form-control-custom:hover, .form-select-custom:hover {
                    border-color: #a7f3d0;
                }

                .form-select-custom:disabled {
                    background-color: #f3f4f6;
                    cursor: not-allowed;
                    opacity: 0.6;
                }

                .form-label-custom {
                    font-weight: 600;
                    color: #374151;
                    margin-bottom: 0.5rem;
                    font-size: 0.95rem;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .label-icon {
                    font-size: 1.2rem;
                    animation: bounce 2s infinite;
                }

                .submit-btn {
                    background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
                    border: none;
                    border-radius: 1rem;
                    padding: 1.25rem 2rem;
                    font-weight: 700;
                    font-size: 1.1rem;
                    color: white;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    box-shadow: 0 10px 25px -5px rgba(34, 197, 94, 0.3);
                    position: relative;
                    overflow: hidden;
                    cursor: pointer;
                    width: 100%;
                    margin-top: 3rem;
                }

                .submit-btn::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: -100%;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(
                        90deg,
                        transparent,
                        rgba(255, 255, 255, 0.3),
                        transparent
                    );
                    transition: left 0.5s;
                }

                .submit-btn:hover::before {
                    left: 100%;
                }

                .submit-btn:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 15px 35px -5px rgba(34, 197, 94, 0.4);
                }

                .submit-btn:active {
                    transform: translateY(-1px);
                }

                .submit-btn:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                    transform: none;
                }

                .result-card {
                    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
                    border-radius: 1.5rem;
                    padding: 2rem;
                    border: 2px solid #bbf7d0;
                    box-shadow: 0 10px 25px -5px rgba(34, 197, 94, 0.2);
                    animation: scaleIn 0.5s ease-out;
                }

                .result-box {
                    background: white;
                    border-radius: 1rem;
                    padding: 1.5rem;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    border: 2px solid transparent;
                }

                .result-box:hover {
                    transform: translateY(-5px) scale(1.02);
                    box-shadow: 0 15px 30px -5px rgba(0, 0, 0, 0.15);
                    border-color: #22c55e;
                }

                .result-value {
                    font-size: 2.5rem;
                    font-weight: 800;
                    background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                    animation: pulse 2s infinite;
                }

                .alert-custom {
                    border-radius: 1rem;
                    padding: 1rem 1.5rem;
                    border: none;
                    animation: fadeInUp 0.5s ease-out;
                    box-shadow: 0 4px 6px -1px rgba(239, 68, 68, 0.2);
                    background-color: #fee2e2;
                    color: #991b1b;
                    margin-bottom: 2rem;
                }

                .title-main {
                    font-size: 2.5rem;
                    font-weight: 800;
                    background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                    margin-bottom: 2rem;
                    text-align: center;
                    animation: fadeInUp 0.6s ease-out;
                }

                .suitable-badge {
                    display: inline-block;
                    background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
                    color: white;
                    padding: 0.25rem 0.75rem;
                    border-radius: 0.5rem;
                    font-size: 0.85rem;
                    font-weight: 600;
                    margin-left: 0.5rem;
                    animation: pulse 2s infinite;
                }

                .info-text {
                    color: #6b7280;
                    font-size: 0.9rem;
                    text-align: center;
                    margin-top: 1rem;
                    animation: fadeIn 1s ease-out;
                }

                .spinner-custom {
                    display: inline-block;
                    width: 1rem;
                    height: 1rem;
                    border: 2px solid rgba(255, 255, 255, 0.3);
                    border-radius: 50%;
                    border-top-color: white;
                    animation: spin 0.6s linear infinite;
                }

                @keyframes spin {
                    to { transform: rotate(360deg); }
                }

                .container {
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 0 1rem;
                }

                .row {
                    display: flex;
                    flex-wrap: wrap;
                    margin: -0.5rem;
                }

                .col-md-6 {
                    flex: 0 0 100%;
                    max-width: 100%;
                    padding: 0.5rem;
                }

                @media (min-width: 768px) {
                    .col-md-6 {
                        flex: 0 0 50%;
                        max-width: 50%;
                    }
                }

                .col-lg-10 {
                    flex: 0 0 100%;
                    max-width: 100%;
                }

                @media (min-width: 992px) {
                    .col-lg-10 {
                        flex: 0 0 83.333333%;
                        max-width: 83.333333%;
                    }
                }

                .justify-content-center {
                    justify-content: center;
                }
            `}</style>

            <div className="prediction-container" style={{ padding: '2rem 0' }}>
                <div className="container">
                    <div className="row justify-content-center">
                        <div className="col-lg-10">
                            <h1 className="title-main">
                                🌾 Crop Yield Prediction
                            </h1>

                            {error && (
                                <div className="alert-custom fade-in-up">
                                    ⚠️ {error}
                                </div>
                            )}

                            <div className="main-card fade-in-up">
                                <div className="card-header-custom">
                                    <h3 style={{
                                        margin: 0,
                                        color: 'white',
                                        textAlign: 'center',
                                        fontWeight: 'bold',
                                        fontSize: '1.75rem',
                                        position: 'relative',
                                        zIndex: 1
                                    }}>
                                        📊 Enter Farm Details
                                    </h3>
                                </div>

                                <div style={{ padding: '2.5rem' }}>
                                    <div className="row">
                                        <div className="col-md-6">
                                            <label className="form-label-custom">
                                                <span className="label-icon">🗺️</span>
                                                State
                                            </label>
                                            <select
                                                name="state"
                                                className="form-select-custom"
                                                onChange={handleYieldChange}
                                                value={yieldData.state}
                                            >
                                                <option value="">Select State</option>
                                                {Object.keys(stateCropMap).sort().map(state => (
                                                    <option key={state} value={state}>{state}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label-custom">
                                                <span className="label-icon">🌱</span>
                                                Crop
                                            </label>
                                            <select
                                                name="crop"
                                                className="form-select-custom"
                                                onChange={handleYieldChange}
                                                value={yieldData.crop}
                                                disabled={!yieldData.state}
                                            >
                                                <option value="">Select Crop</option>
                                                {availableCrops.map(crop => (
                                                    <option key={crop} value={crop}>
                                                        {crop.charAt(0).toUpperCase() + crop.slice(1)}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label-custom">
                                                <span className="label-icon">🏔️</span>
                                                Soil Type
                                                {yieldData.crop && (
                                                    <span className="suitable-badge">
                                                        ✓ Suitable for {yieldData.crop}
                                                    </span>
                                                )}
                                            </label>
                                            <select
                                                name="soil_type"
                                                className="form-select-custom"
                                                onChange={handleYieldChange}
                                                value={yieldData.soil_type}
                                                disabled={!yieldData.crop}
                                            >
                                                <option value="">Select Soil Type</option>
                                                {(availableSoils.length > 0 ? availableSoils : soilTypes).map(soil => (
                                                    <option key={soil} value={soil}>{soil}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label-custom">
                                                <span className="label-icon">🌤️</span>
                                                Season
                                            </label>
                                            <select
                                                name="season"
                                                className="form-select-custom"
                                                onChange={handleYieldChange}
                                                value={yieldData.season}
                                            >
                                                <option value="">Select Season</option>
                                                {seasons.map(season => (
                                                    <option key={season} value={season}>{season}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label-custom">
                                                <span className="label-icon">📏</span>
                                                Area (Hectares)
                                            </label>
                                            <input
                                                type="number"
                                                step="any"
                                                name="area"
                                                className="form-control-custom"
                                                onChange={handleYieldChange}
                                                placeholder="e.g. 2.5"
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label-custom">
                                                <span className="label-icon">🌧️</span>
                                                Annual Rainfall (mm)
                                            </label>
                                            <input
                                                type="number"
                                                step="any"
                                                name="rainfall"
                                                className="form-control-custom"
                                                onChange={handleYieldChange}
                                                placeholder="e.g. 1100"
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label-custom">
                                                <span className="label-icon">🧪</span>
                                                Fertilizer (kg)
                                            </label>
                                            <input
                                                type="number"
                                                step="any"
                                                name="fertilizer"
                                                className="form-control-custom"
                                                onChange={handleYieldChange}
                                                placeholder="e.g. 150"
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label-custom">
                                                <span className="label-icon">💊</span>
                                                Pesticide (kg)
                                            </label>
                                            <input
                                                type="number"
                                                step="any"
                                                name="pesticide"
                                                className="form-control-custom"
                                                onChange={handleYieldChange}
                                                placeholder="e.g. 15"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        className="submit-btn"
                                        onClick={handleYieldSubmit}
                                        disabled={loadingYield}
                                    >
                                        {loadingYield ? (
                                            <>
                                                <span className="spinner-custom" style={{ marginRight: '0.5rem' }}></span>
                                                Calculating Prediction...
                                            </>
                                        ) : (
                                            <>
                                                ✨ Generate Prediction
                                            </>
                                        )}
                                    </button>

                                    {yieldResult && (
                                        <div className="result-card" style={{ marginTop: '2rem' }}>
                                            <h5 style={{
                                                fontWeight: 'bold',
                                                marginBottom: '1.5rem',
                                                textAlign: 'center',
                                                fontSize: '1.5rem',
                                                color: '#16a34a',
                                                borderBottom: '3px solid #22c55e',
                                                paddingBottom: '1rem'
                                            }}>
                                                🏆 Prediction Results
                                            </h5>
                                            <div className="row">
                                                <div className="col-md-6">
                                                    <div className="result-box" style={{ textAlign: 'center' }}>
                                                        <div style={{
                                                            color: '#6b7280',
                                                            fontSize: '0.85rem',
                                                            textTransform: 'uppercase',
                                                            fontWeight: 'bold',
                                                            marginBottom: '0.5rem'
                                                        }}>
                                                            📊 Predicted Yield
                                                        </div>
                                                        <div className="result-value">
                                                            {yieldResult.predicted_yield}
                                                        </div>
                                                        <div style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                                                            quintals / hectare
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <div className="result-box" style={{ textAlign: 'center' }}>
                                                        <div style={{
                                                            color: '#6b7280',
                                                            fontSize: '0.85rem',
                                                            textTransform: 'uppercase',
                                                            fontWeight: 'bold',
                                                            marginBottom: '0.5rem'
                                                        }}>
                                                            📦 Total Production
                                                        </div>
                                                        <div className="result-value">
                                                            {yieldResult.total_production}
                                                        </div>
                                                        <div style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                                                            quintals (Total)
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="info-text">
                                                ℹ️ Based on your provided <strong>{yieldData.soil_type}</strong> soil and <strong>{yieldData.season}</strong> season conditions.
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Predictions;