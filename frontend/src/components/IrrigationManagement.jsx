import React, { useState, useEffect } from "react";
import api from "../api/axios";

const IrrigationManagement = () => {
    const [state, setState] = useState("");
    const [crop, setCrop] = useState("");
    const [season, setSeason] = useState("");
    const [crops, setCrops] = useState([]);
    const [showMethods, setShowMethods] = useState(false);
    const [irrigationInfo, setIrrigationInfo] = useState(null);
    const [loading, setLoading] = useState(true);

    const [stateCropMap, setStateCropMap] = useState({});
    const [allCropsIrrigation, setAllCropsIrrigation] = useState({});
    const [irrigationMethods, setIrrigationMethods] = useState({});

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const [cropsRes, irrigationRes] = await Promise.all([
                    api.get("/crops"),
                    api.get("/irrigation/data")
                ]);

                setStateCropMap(cropsRes.data.stateCropMap);
                setAllCropsIrrigation(irrigationRes.data.irrigationData);
                setIrrigationMethods(irrigationRes.data.methods);
            } catch (err) {
                console.error("Error fetching irrigation data:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAllData();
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

    const getIrrigationSchedule = () => {
        if (!crop) {
            alert("Please select a crop");
            return;
        }

        const cropData = allCropsIrrigation[crop.toLowerCase()];
        if (!cropData) {
            alert("Irrigation data not available for this crop");
            setIrrigationInfo(null);
            return;
        }

        setIrrigationInfo(cropData);
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8fafc' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    const indianStates = Object.keys(stateCropMap);

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #dbeafe 0%, #e0e7ff 100%)",
            padding: "2rem 1rem"
        }}>
            <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
                {/* Header */}
                <div style={{
                    background: "white", borderRadius: "1.5rem", padding: "2rem",
                    marginBottom: "2rem", boxShadow: "0 10px 30px rgba(0,0,0,0.1)", textAlign: "center"
                }}>
                    <h2 style={{
                        fontSize: "2.5rem", fontWeight: "bold",
                        background: "linear-gradient(to right, #3b82f6, #2563eb)",
                        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: "0.5rem"
                    }}>
                        💧 Irrigation Management System
                    </h2>
                    <p style={{ color: "#6b7280", fontSize: "1.1rem" }}>
                        Complete water management guide for all crops
                    </p>
                </div>

                {/* Input Form */}
                <div style={{
                    background: "white", borderRadius: "1.5rem", padding: "2rem",
                    marginBottom: "2rem", boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
                }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
                        <div>
                            <label style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block" }}>🗺️ State</label>
                            <select value={state} onChange={e => setState(e.target.value)}
                                style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "2px solid #e5e7eb", fontSize: "1rem" }}>
                                <option value="">Select State</option>
                                {indianStates.map((s, i) => <option key={i} value={s}>{s}</option>)}
                            </select>
                        </div>

                        <div>
                            <label style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block" }}>🌱 Crop</label>
                            <select value={crop} onChange={e => setCrop(e.target.value)}
                                disabled={!state}
                                style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "2px solid #e5e7eb", fontSize: "1rem", backgroundColor: state ? "white" : "#f9fafb" }}>
                                <option value="">Select Crop</option>
                                {crops.map((c, i) => <option key={i} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                            </select>
                        </div>

                        <div>
                            <label style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block" }}>🌾 Season (Optional)</label>
                            <select value={season} onChange={e => setSeason(e.target.value)}
                                style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "2px solid #e5e7eb", fontSize: "1rem" }}>
                                <option value="">All Seasons</option>
                                <option value="Kharif">Kharif (Monsoon)</option>
                                <option value="Rabi">Rabi (Winter)</option>
                                <option value="Zaid">Zaid (Summer)</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                        <button onClick={getIrrigationSchedule}
                            style={{
                                background: "linear-gradient(to right, #3b82f6, #2563eb)",
                                color: "white", padding: "0.75rem 2rem", borderRadius: "0.5rem",
                                border: "none", fontWeight: "600", fontSize: "1rem", cursor: "pointer"
                            }}>
                            📊 Get Irrigation Schedule
                        </button>
                        <button onClick={() => setShowMethods(!showMethods)}
                            style={{
                                background: "linear-gradient(to right, #10b981, #059669)",
                                color: "white", padding: "0.75rem 2rem", borderRadius: "0.5rem",
                                border: "none", fontWeight: "600", fontSize: "1rem", cursor: "pointer"
                            }}>
                            💧 Irrigation Methods
                        </button>
                    </div>
                </div>

                {/* Irrigation Methods */}
                {showMethods && (
                    <div style={{
                        background: "white", borderRadius: "1.5rem", padding: "2rem",
                        marginBottom: "2rem", boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
                    }}>
                        <h3 style={{ fontSize: "1.8rem", fontWeight: "bold", marginBottom: "1.5rem", color: "#1f2937" }}>
                            💧 Irrigation Methods Comparison
                        </h3>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
                            {Object.entries(irrigationMethods).map(([key, method]) => (
                                <div key={key} style={{
                                    border: "2px solid #e5e7eb", borderRadius: "1rem", padding: "1.5rem",
                                    background: key === "drip" ? "#f0fdf4" : "white"
                                }}>
                                    <h4 style={{ fontSize: "1.3rem", fontWeight: "bold", marginBottom: "1rem", color: "#1f2937" }}>
                                        {method.name}
                                    </h4>
                                    <div style={{ marginBottom: "0.75rem" }}>
                                        <strong>Efficiency:</strong> <span style={{ color: "#059669", fontWeight: "600" }}>{method.efficiency}</span>
                                    </div>
                                    <div style={{ marginBottom: "0.75rem" }}>
                                        <strong>Cost:</strong> {method.cost}
                                    </div>
                                    <div style={{ marginBottom: "0.75rem" }}>
                                        <strong>✅ Pros:</strong> {method.pros}
                                    </div>
                                    <div style={{ marginBottom: "0.75rem" }}>
                                        <strong>❌ Cons:</strong> {method.cons}
                                    </div>
                                    <div style={{ padding: "0.5rem", background: "#f3f4f6", borderRadius: "0.5rem", marginTop: "1rem" }}>
                                        <strong>Best for:</strong> {method.bestFor}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Irrigation Schedule */}
                {irrigationInfo && (
                    <div style={{
                        background: "white", borderRadius: "1.5rem", padding: "2rem",
                        marginBottom: "2rem", boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
                    }}>
                        <h3 style={{ fontSize: "1.8rem", fontWeight: "bold", marginBottom: "0.5rem", color: "#1f2937" }}>
                            📅 Irrigation Schedule for {crop.charAt(0).toUpperCase() + crop.slice(1)}
                        </h3>
                        <p style={{ fontSize: "1.1rem", color: "#059669", fontWeight: "600", marginBottom: "1.5rem" }}>
                            Total Water Required: {irrigationInfo.totalWater}
                        </p>

                        {/* Growth Stages */}
                        <div style={{ marginBottom: "2rem" }}>
                            <h4 style={{ fontSize: "1.4rem", fontWeight: "bold", marginBottom: "1rem", color: "#1f2937" }}>
                                🌱 Growth Stages & Water Requirements
                            </h4>
                            <div style={{ overflowX: "auto" }}>
                                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                    <thead>
                                        <tr style={{ background: "#f3f4f6" }}>
                                            <th style={{ padding: "0.75rem", textAlign: "left", borderBottom: "2px solid #e5e7eb" }}>Stage</th>
                                            <th style={{ padding: "0.75rem", textAlign: "left", borderBottom: "2px solid #e5e7eb" }}>Days</th>
                                            <th style={{ padding: "0.75rem", textAlign: "left", borderBottom: "2px solid #e5e7eb" }}>Water</th>
                                            <th style={{ padding: "0.75rem", textAlign: "left", borderBottom: "2px solid #e5e7eb" }}>Frequency</th>
                                            <th style={{ padding: "0.75rem", textAlign: "left", borderBottom: "2px solid #e5e7eb" }}>Tips</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {irrigationInfo.stages.map((stage, idx) => (
                                            <tr key={idx} style={{
                                                background: stage.critical ? "#fef3c7" : "white",
                                                borderBottom: "1px solid #e5e7eb"
                                            }}>
                                                <td style={{ padding: "0.75rem", fontWeight: "600" }}>
                                                    {stage.critical && "⚠️ "}{stage.stage}
                                                </td>
                                                <td style={{ padding: "0.75rem" }}>{stage.days}</td>
                                                <td style={{ padding: "0.75rem", color: "#059669", fontWeight: "600" }}>{stage.water}</td>
                                                <td style={{ padding: "0.75rem" }}>{stage.frequency}</td>
                                                <td style={{ padding: "0.75rem", fontSize: "0.9rem", color: "#6b7280" }}>{stage.tips}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Water Saving Tips */}
                        <div style={{ background: "#f0fdf4", borderRadius: "1rem", padding: "1.5rem", marginBottom: "1.5rem" }}>
                            <h4 style={{ fontSize: "1.3rem", fontWeight: "bold", marginBottom: "1rem", color: "#059669" }}>
                                💡 Water Saving Tips
                            </h4>
                            <ul style={{ paddingLeft: "1.5rem", margin: 0 }}>
                                {irrigationInfo.tips.map((tip, idx) => (
                                    <li key={idx} style={{ marginBottom: "0.5rem", color: "#1f2937" }}>{tip}</li>
                                ))}
                            </ul>
                        </div>

                        {/* Season-specific Info */}
                        {irrigationInfo.seasons && (
                            <div style={{ background: "#eff6ff", borderRadius: "1rem", padding: "1.5rem" }}>
                                <h4 style={{ fontSize: "1.3rem", fontWeight: "bold", marginBottom: "1rem", color: "#2563eb" }}>
                                    🌾 Season-wise Irrigation
                                </h4>
                                {Object.entries(irrigationInfo.seasons).map(([seasonName, info]) => (
                                    <div key={seasonName} style={{
                                        marginBottom: "0.75rem",
                                        padding: "0.75rem",
                                        background: season === seasonName ? "#dbeafe" : "white",
                                        borderRadius: "0.5rem"
                                    }}>
                                        <strong>{seasonName}:</strong> {info}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Info Box */}
                {!irrigationInfo && !showMethods && (
                    <div style={{
                        background: "white", borderRadius: "1.5rem", padding: "2rem",
                        boxShadow: "0 10px 30px rgba(0,0,0,0.1)", textAlign: "center"
                    }}>
                        <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>🌾</div>
                        <h3 style={{ fontSize: "1.5rem", color: "#6b7280", marginBottom: "0.5rem" }}>
                            Select your state and crop to get started
                        </h3>
                        <p style={{ color: "#9ca3af" }}>
                            Get detailed irrigation schedules, water requirements, and expert tips
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default IrrigationManagement;
