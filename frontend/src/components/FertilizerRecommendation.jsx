import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const FertilizerRecommendation = () => {
    const [state, setState] = useState("");
    const [crop, setCrop] = useState("");
    const [soilType, setSoilType] = useState("");
    const [area, setArea] = useState("");

    const [stateCropMap, setStateCropMap] = useState({});
    const [crops, setCrops] = useState([]);
    const [fertilizerData, setFertilizerData] = useState({});
    const [soilTypes, setSoilTypes] = useState([]);

    const [recommendation, setRecommendation] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [cropsRes, fertRes] = await Promise.all([
                    api.get('/crops'),
                    api.get('/fertilizer/data')
                ]);

                setStateCropMap(cropsRes.data.stateCropMap);
                setFertilizerData(fertRes.data.fertilizerData);
                setSoilTypes(fertRes.data.soilTypes);
            } catch (err) {
                console.error("Error fetching fertilizer data", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        if (!state) {
            setCrops([]);
            setCrop("");
            return;
        }
        const stateCrops = stateCropMap[state] || [];
        setCrops(stateCrops);
        setCrop("");
    }, [state, stateCropMap]);

    const getRecommendation = () => {
        if (!crop || !soilType) {
            alert("Please select crop and soil type");
            return;
        }

        const data = fertilizerData[crop.toLowerCase()];
        if (!data) {
            alert("Fertilizer data not available for this crop");
            return;
        }

        // Calculate total scaled amounts
        const areaNum = parseFloat(area) || 1;

        setRecommendation({
            ...data,
            totalArea: areaNum,
            basalScaled: Object.fromEntries(
                Object.entries(data.basal).map(([key, value]) => {
                    if (key === 'perAcre') return [key, value];
                    const amount = parseFloat(value);
                    return [key, `${(amount * areaNum).toFixed(1)} kg`];
                })
            )
        });
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
                <div className="spinner-border text-warning" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #fcd34d 100%)",
            padding: "2rem 1rem",
            margin: "-1.5rem" /* Offset dashboard padding */
        }}>
            <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
                {/* Header */}
                <div style={{
                    background: "white",
                    borderRadius: "1.5rem",
                    padding: "2rem",
                    marginBottom: "2rem",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
                    textAlign: "center"
                }}>
                    <h2 style={{
                        fontSize: "2.5rem",
                        fontWeight: "bold",
                        background: "linear-gradient(to right, #f59e0b, #d97706)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        marginBottom: "0.5rem"
                    }}>
                        🧪 Fertilizer Recommendation System
                    </h2>
                    <p style={{ color: "#6b7280", fontSize: "1.1rem" }}>
                        Get customized fertilizer schedules for maximum yield
                    </p>
                </div>

                {/* Input Form */}
                <div style={{
                    background: "white",
                    borderRadius: "1.5rem",
                    padding: "2rem",
                    marginBottom: "2rem",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.15)"
                }}>
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                        gap: "1rem",
                        marginBottom: "1.5rem"
                    }}>
                        <div>
                            <label style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block" }}>
                                🗺️ State
                            </label>
                            <select
                                value={state}
                                onChange={e => setState(e.target.value)}
                                className="form-select border-2"
                                style={{ padding: "0.75rem", borderRadius: "0.5rem" }}
                            >
                                <option value="">Select State</option>
                                {Object.keys(stateCropMap).sort().map((s, i) => (
                                    <option key={i} value={s}>{s}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block" }}>
                                🌱 Crop
                            </label>
                            <select
                                value={crop}
                                onChange={e => setCrop(e.target.value)}
                                disabled={!state}
                                className="form-select border-2"
                                style={{ padding: "0.75rem", borderRadius: "0.5rem" }}
                            >
                                <option value="">Select Crop</option>
                                {crops.map((c, i) => (
                                    <option key={i} value={c}>
                                        {c.charAt(0).toUpperCase() + c.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block" }}>
                                🏔️ Soil Type
                            </label>
                            <select
                                value={soilType}
                                onChange={e => setSoilType(e.target.value)}
                                className="form-select border-2"
                                style={{ padding: "0.75rem", borderRadius: "0.5rem" }}
                            >
                                <option value="">Select Soil Type</option>
                                {soilTypes.map((s, i) => (
                                    <option key={i} value={s}>
                                        {s.charAt(0).toUpperCase() + s.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block" }}>
                                📏 Area (acres)
                            </label>
                            <input
                                type="number"
                                value={area}
                                onChange={e => setArea(e.target.value)}
                                placeholder="Enter area"
                                className="form-control border-2"
                                style={{ padding: "0.75rem", borderRadius: "0.5rem" }}
                            />
                        </div>
                    </div>

                    <button
                        onClick={getRecommendation}
                        style={{
                            background: "linear-gradient(to right, #f59e0b, #d97706)",
                            color: "white",
                            padding: "0.75rem 2rem",
                            borderRadius: "0.5rem",
                            border: "none",
                            fontWeight: "600",
                            fontSize: "1rem",
                            cursor: "pointer",
                            width: "100%"
                        }}
                    >
                        📊 Get Fertilizer Recommendation
                    </button>
                </div>

                {/* Recommendations */}
                {recommendation && (
                    <div className="fade-in">
                        {/* NPK Overview */}
                        <div style={{
                            background: "white",
                            borderRadius: "1.5rem",
                            padding: "2rem",
                            marginBottom: "2rem",
                            boxShadow: "0 10px 30px rgba(0,0,0,0.15)"
                        }}>
                            <h3 style={{
                                fontSize: "1.8rem",
                                fontWeight: "bold",
                                marginBottom: "1rem",
                                color: "#1f2937"
                            }}>
                                📋 NPK Requirement for {crop.charAt(0).toUpperCase() + crop.slice(1)}
                            </h3>
                            <div style={{
                                background: "#fef3c7",
                                padding: "1.5rem",
                                borderRadius: "1rem",
                                fontSize: "1.3rem",
                                fontWeight: "600",
                                color: "#92400e",
                                textAlign: "center"
                            }}>
                                N:P:K = {recommendation.npk} kg/acre
                            </div>
                        </div>

                        {/* Basal Dose */}
                        <div style={{
                            background: "white",
                            borderRadius: "1.5rem",
                            padding: "2rem",
                            marginBottom: "2rem",
                            boxShadow: "0 10px 30px rgba(0,0,0,0.15)"
                        }}>
                            <h3 style={{
                                fontSize: "1.8rem",
                                fontWeight: "bold",
                                marginBottom: "1rem",
                                color: "#1f2937"
                            }}>
                                🌱 Basal Dose (At Sowing/Planting)
                            </h3>
                            <div style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                                gap: "1rem"
                            }}>
                                {Object.entries(recommendation.basalScaled).map(([key, value]) => {
                                    if (key === 'perAcre') return null;
                                    return (
                                        <div
                                            key={key}
                                            style={{
                                                background: "#fef3c7",
                                                padding: "1.5rem",
                                                borderRadius: "1rem",
                                                textAlign: "center",
                                                border: "2px solid #fcd34d"
                                            }}
                                        >
                                            <div style={{
                                                fontSize: "0.9rem",
                                                color: "#92400e",
                                                marginBottom: "0.5rem",
                                                textTransform: "uppercase"
                                            }}>
                                                {key}
                                            </div>
                                            <div style={{
                                                fontSize: "1.5rem",
                                                fontWeight: "bold",
                                                color: "#78350f"
                                            }}>
                                                {value}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Top Dressing Schedule */}
                        <div style={{
                            background: "white",
                            borderRadius: "1.5rem",
                            padding: "2rem",
                            marginBottom: "2rem",
                            boxShadow: "0 10px 30px rgba(0,0,0,0.15)"
                        }}>
                            <h3 style={{
                                fontSize: "1.8rem",
                                fontWeight: "bold",
                                marginBottom: "1rem",
                                color: "#1f2937"
                            }}>
                                📅 Top Dressing Schedule
                            </h3>
                            {recommendation.topDressing.map((dose, idx) => (
                                <div
                                    key={idx}
                                    style={{
                                        background: "#fef3c7",
                                        padding: "1.5rem",
                                        borderRadius: "1rem",
                                        marginBottom: "1rem",
                                        border: "2px solid #fcd34d"
                                    }}
                                >
                                    <div style={{
                                        fontSize: "1.2rem",
                                        fontWeight: "bold",
                                        color: "#92400e",
                                        marginBottom: "0.5rem"
                                    }}>
                                        {dose.stage}
                                    </div>
                                    <div style={{
                                        fontSize: "1.1rem",
                                        color: "#78350f",
                                        marginBottom: "0.5rem"
                                    }}>
                                        Apply: {dose.fertilizer}
                                    </div>
                                    <div style={{ fontSize: "0.95rem", color: "#6b7280" }}>
                                        💡 {dose.tip}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Organic Fertilizers */}
                        <div style={{
                            background: "white",
                            borderRadius: "1.5rem",
                            padding: "2rem",
                            marginBottom: "2rem",
                            boxShadow: "0 10px 30px rgba(0,0,0,0.15)"
                        }}>
                            <h3 style={{
                                fontSize: "1.8rem",
                                fontWeight: "bold",
                                marginBottom: "1rem",
                                color: "#1f2937"
                            }}>
                                🌿 Organic Fertilizers
                            </h3>
                            <div style={{
                                background: "#d1fae5",
                                padding: "1.5rem",
                                borderRadius: "1rem",
                                border: "2px solid #86efac"
                            }}>
                                <p style={{
                                    fontSize: "1.1rem",
                                    color: "#065f46",
                                    margin: 0,
                                    fontWeight: "600"
                                }}>
                                    {recommendation.organic}
                                </p>
                            </div>
                        </div>

                        {/* Micronutrients */}
                        <div style={{
                            background: "white",
                            borderRadius: "1.5rem",
                            padding: "2rem",
                            marginBottom: "2rem",
                            boxShadow: "0 10px 30px rgba(0,0,0,0.15)"
                        }}>
                            <h3 style={{
                                fontSize: "1.8rem",
                                fontWeight: "bold",
                                marginBottom: "1rem",
                                color: "#1f2937"
                            }}>
                                ⚡ Micronutrients
                            </h3>
                            <div style={{
                                background: "#dbeafe",
                                padding: "1.5rem",
                                borderRadius: "1rem",
                                border: "2px solid #93c5fd"
                            }}>
                                <p style={{
                                    fontSize: "1.1rem",
                                    color: "#1e3a8a",
                                    margin: 0,
                                    fontWeight: "600"
                                }}>
                                    {recommendation.micronutrients}
                                </p>
                            </div>
                        </div>

                        {/* Expert Tips */}
                        <div style={{
                            background: "white",
                            borderRadius: "1.5rem",
                            padding: "2rem",
                            marginBottom: "2rem",
                            boxShadow: "0 10px 30px rgba(0,0,0,0.15)"
                        }}>
                            <h3 style={{
                                fontSize: "1.8rem",
                                fontWeight: "bold",
                                marginBottom: "1rem",
                                color: "#1f2937"
                            }}>
                                💡 Expert Tips
                            </h3>
                            <ul style={{
                                paddingLeft: "1.5rem",
                                margin: 0,
                                listStyle: "none"
                            }}>
                                {recommendation.tips.map((tip, idx) => (
                                    <li
                                        key={idx}
                                        style={{
                                            marginBottom: "0.75rem",
                                            padding: "1rem",
                                            background: "#f3f4f6",
                                            borderRadius: "0.5rem",
                                            borderLeft: "4px solid #f59e0b"
                                        }}
                                    >
                                        ✅ {tip}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Soil-Specific Recommendations */}
                        {soilType && recommendation.soilSpecific[soilType.toLowerCase()] && (
                            <div style={{
                                background: "white",
                                borderRadius: "1.5rem",
                                padding: "2rem",
                                boxShadow: "0 10px 30px rgba(0,0,0,0.15)"
                            }}>
                                <h3 style={{
                                    fontSize: "1.8rem",
                                    fontWeight: "bold",
                                    marginBottom: "1rem",
                                    color: "#1f2937"
                                }}>
                                    🏔️ Specific for {soilType.charAt(0).toUpperCase() + soilType.slice(1)} Soil
                                </h3>
                                <div style={{
                                    background: "#fef3c7",
                                    padding: "1.5rem",
                                    borderRadius: "1rem",
                                    border: "2px solid #fcd34d"
                                }}>
                                    <p style={{
                                        fontSize: "1.1rem",
                                        color: "#92400e",
                                        margin: 0,
                                        fontWeight: "600"
                                    }}>
                                        ⚠️ {recommendation.soilSpecific[soilType.toLowerCase()]}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Info Box */}
                {!recommendation && (
                    <div style={{
                        background: "white",
                        borderRadius: "1.5rem",
                        padding: "4rem 2rem",
                        boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
                        textAlign: "center"
                    }}>
                        <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>🧪</div>
                        <h3 style={{
                            fontSize: "1.5rem",
                            color: "#6b7280",
                            marginBottom: "0.5rem"
                        }}>
                            Select crop and soil type to get started
                        </h3>
                        <p style={{ color: "#9ca3af" }}>
                            Get customized fertilizer schedules with basal, top dressing, and organic recommendations
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FertilizerRecommendation;
