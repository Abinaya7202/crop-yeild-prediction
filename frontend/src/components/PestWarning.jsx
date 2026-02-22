import React, { useState, useEffect } from "react";
import api from "../api/axios";

const PestWarning = () => {
    const [state, setState] = useState("");
    const [crop, setCrop] = useState("");
    const [season, setSeason] = useState("");
    const [crops, setCrops] = useState([]);
    const [temperature, setTemperature] = useState("");
    const [selectedPest, setSelectedPest] = useState(null);
    const [pestWarnings, setPestWarnings] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [dataLoading, setDataLoading] = useState(true);

    const [stateCropMap, setStateCropMap] = useState({});
    const [allCROP_PESTS, setAllCROP_PESTS] = useState({});

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const [cropsRes, pestsRes] = await Promise.all([
                    api.get("/crops"),
                    api.get("/pests/data")
                ]);

                setStateCropMap(cropsRes.data.stateCropMap);
                setAllCROP_PESTS(pestsRes.data.pestData);
            } catch (err) {
                console.error("Error fetching pest data:", err);
            } finally {
                setDataLoading(false);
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

    const checkPestRisk = () => {
        if (!state || !crop) {
            alert("Please select State and Crop");
            return;
        }

        setIsLoading(true);
        const pests = allCROP_PESTS[crop.toLowerCase()] || [];

        const warnings = pests.map(pest => {
            let riskScore = 50;

            if (pest.severity === "High") riskScore += 30;
            else if (pest.severity === "Medium") riskScore += 15;

            if (season && pest.season && pest.season.toLowerCase().includes(season.toLowerCase())) {
                riskScore += 20;
            }

            return { ...pest, riskScore: Math.min(riskScore, 100) };
        });

        warnings.sort((a, b) => b.riskScore - a.riskScore);
        setPestWarnings(warnings);
        setIsLoading(false);
    };

    const getRiskColor = (riskScore) => {
        if (riskScore >= 80) return '#dc2626';
        if (riskScore >= 60) return '#f59e0b';
        if (riskScore >= 40) return '#eab308';
        return '#22c55e';
    };

    const getRiskBadge = (riskScore) => {
        if (riskScore >= 80) return { text: 'Critical', color: '#dc2626', bg: '#fee2e2' };
        if (riskScore >= 60) return { text: 'High', color: '#f59e0b', bg: '#fed7aa' };
        if (riskScore >= 40) return { text: 'Moderate', color: '#eab308', bg: '#fef3c7' };
        return { text: 'Low', color: '#22c55e', bg: '#d1fae5' };
    };

    if (dataLoading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#fffbeb' }}>
                <div className="spinner-border text-danger" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    const indianStates = Object.keys(stateCropMap);

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #fef3c7 0%, #fee2e2 100%)",
            padding: "2rem 1rem",
            position: "relative",
            overflow: "hidden"
        }}>
            <div style={{
                position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
                backgroundImage: "url('https://images.unsplash.com/photo-1596733430284-f7437764b1a9?w=1200&h=800&fit=crop')",
                backgroundSize: "cover", backgroundPosition: "center",
                opacity: 0.03, zIndex: 0
            }}></div>

            <div style={{ maxWidth: "1200px", margin: "0 auto", position: "relative", zIndex: 1 }}>
                <div style={{
                    background: "rgba(255, 255, 255, 0.95)", backdropFilter: "blur(10px)",
                    borderRadius: "1.5rem", padding: "2rem",
                    marginBottom: "2rem", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
                    border: "1px solid rgba(255, 255, 255, 0.5)"
                }}>
                    <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
                        <h2 style={{
                            fontSize: "2.5rem", fontWeight: "bold",
                            background: "linear-gradient(to right, #dc2626, #f59e0b)",
                            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
                        }}>
                            🐛 Pest Warning System
                        </h2>
                        <p style={{ color: "#6b7280", fontSize: "1.1rem" }}>
                            Easy-to-understand pest identification and control
                        </p>
                    </div>

                    <div className="row">
                        <div className="col-md-3 mb-3">
                            <label style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block", color: "#374151" }}>🗺️ State</label>
                            <select className="form-select" value={state} onChange={e => setState(e.target.value)}
                                style={{ padding: "0.875rem 1rem", borderRadius: "0.75rem", border: "2px solid #e5e7eb" }}>
                                <option value="">Select State</option>
                                {indianStates.map((s, i) => <option key={i} value={s}>{s}</option>)}
                            </select>
                        </div>

                        <div className="col-md-3 mb-3">
                            <label style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block", color: "#374151" }}>🌱 Crop</label>
                            <select className="form-select" value={crop} onChange={e => setCrop(e.target.value)}
                                disabled={!state}
                                style={{ padding: "0.875rem 1rem", borderRadius: "0.75rem", border: "2px solid #e5e7eb", opacity: !state ? 0.6 : 1 }}>
                                <option value="">Select Crop</option>
                                {crops.map((c, i) => <option key={i} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                            </select>
                        </div>

                        <div className="col-md-3 mb-3">
                            <label style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block", color: "#374151" }}>🌤️ Season</label>
                            <select className="form-select" value={season} onChange={e => setSeason(e.target.value)}
                                style={{ padding: "0.875rem 1rem", borderRadius: "0.75rem", border: "2px solid #e5e7eb" }}>
                                <option value="">Select Season</option>
                                <option value="Kharif">Kharif (Monsoon)</option>
                                <option value="Rabi">Rabi (Winter)</option>
                                <option value="Zaid">Zaid (Summer)</option>
                            </select>
                        </div>

                        <div className="col-md-3 mb-3">
                            <label style={{ fontWeight: "600", marginBottom: "0.5rem", display: "block", color: "#374151" }}>🌡️ Temperature (°C)</label>
                            <input className="form-control" type="number" placeholder="Optional"
                                value={temperature} onChange={e => setTemperature(e.target.value)}
                                style={{ padding: "0.875rem 1rem", borderRadius: "0.75rem", border: "2px solid #e5e7eb" }} />
                        </div>
                    </div>

                    <button className="btn w-100" onClick={checkPestRisk} disabled={isLoading}
                        style={{
                            background: "linear-gradient(to right, #dc2626, #f59e0b)", color: "white",
                            padding: "1rem", borderRadius: "0.75rem", border: "none", fontWeight: "600",
                            fontSize: "1.05rem", marginTop: "1rem", boxShadow: "0 4px 15px rgba(220, 38, 38, 0.3)",
                            transition: "all 0.3s ease"
                        }}>
                        {isLoading ? "Analyzing..." : "🔍 Check Pest Risk"}
                    </button>
                </div>

                {pestWarnings.length > 0 && (
                    <div style={{ animation: "slideUp 0.5s ease-out" }}>
                        <div style={{
                            background: "rgba(255, 255, 255, 0.95)", borderRadius: "1.5rem", padding: "1.5rem",
                            marginBottom: "1.5rem", boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1)",
                            border: "1px solid rgba(255, 255, 255, 0.5)"
                        }}>
                            <h4 style={{ margin: 0, color: "#1f2937", fontWeight: "700" }}>
                                📊 Found {pestWarnings.length} pest(s) for {crop}
                            </h4>
                            <p style={{ margin: "0.5rem 0 0 0", color: "#6b7280", fontSize: "0.95rem" }}>
                                Click on each pest to see detailed identification and control strategies
                            </p>
                        </div>

                        {pestWarnings.map((pest, idx) => {
                            const badge = getRiskBadge(pest.riskScore);
                            return (
                                <div key={idx} style={{
                                    background: "rgba(255, 255, 255, 0.95)", borderRadius: "1.5rem", padding: "1.5rem",
                                    marginBottom: "1.5rem", border: `3px solid ${getRiskColor(pest.riskScore)}`,
                                    boxShadow: "0 15px 35px rgba(0, 0, 0, 0.15)", cursor: "pointer",
                                    transition: "all 0.3s ease"
                                }}
                                    onClick={() => setSelectedPest(selectedPest === idx ? null : idx)}>

                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                        <div style={{ flex: 1 }}>
                                            <h4 style={{ margin: "0 0 0.5rem 0", fontSize: "1.5rem", fontWeight: "700", color: "#1f2937" }}>
                                                {pest.riskScore >= 70 ? "⚠️" : "ℹ️"} {pest.name}
                                            </h4>
                                            <p style={{ margin: "0 0 0.5rem 0", color: "#4b5563", fontSize: "0.95rem" }}>
                                                <strong>Type:</strong> {pest.type}
                                            </p>
                                            <p style={{ margin: 0, color: "#dc2626", fontSize: "0.95rem", fontWeight: "600" }}>
                                                💡 {pest.easySymptoms}
                                            </p>
                                        </div>
                                        <div style={{ textAlign: "right", marginLeft: "1rem" }}>
                                            <span style={{
                                                padding: "0.6rem 1.25rem", borderRadius: "2rem",
                                                backgroundColor: badge.bg, color: badge.color,
                                                fontWeight: "800", fontSize: "0.95rem", whiteSpace: "nowrap",
                                                boxShadow: "0 2px 5px rgba(0,0,0,0.05)"
                                            }}>
                                                {badge.text} Risk
                                            </span>
                                            <div style={{ marginTop: "0.75rem", fontSize: "0.9rem", color: "#6b7280" }}>
                                                Severity: <strong>{pest.severity}</strong>
                                            </div>
                                        </div>
                                    </div>

                                    {selectedPest === idx && (
                                        <div style={{
                                            marginTop: "1.5rem", paddingTop: "1.5rem",
                                            borderTop: "2px solid #e5e7eb"
                                        }}>
                                            <div className="row">
                                                <div className="col-md-6 mb-4">
                                                    <div style={{
                                                        background: "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)",
                                                        padding: "1.5rem", borderRadius: "1.25rem", border: "2px solid #fca5a5",
                                                        height: "100%"
                                                    }}>
                                                        <h5 style={{ color: "#991b1b", marginBottom: "1rem", fontWeight: "700", fontSize: "1.2rem" }}>
                                                            💥 Damage & Loss
                                                        </h5>
                                                        <p style={{ margin: 0, color: "#7f1d1d", fontSize: "1rem", lineHeight: "1.6" }}>
                                                            {pest.damage}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="col-md-6 mb-4">
                                                    <div style={{
                                                        background: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)",
                                                        padding: "1.5rem", borderRadius: "1.25rem", border: "2px solid #93c5fd",
                                                        height: "100%"
                                                    }}>
                                                        <h5 style={{ color: "#1e40af", marginBottom: "1rem", fontWeight: "700", fontSize: "1.2rem" }}>
                                                            📅 Peak Season
                                                        </h5>
                                                        <p style={{ margin: 0, color: "#1e3a8a", fontSize: "1.1rem" }}>
                                                            <strong>{pest.season}</strong>
                                                        </p>
                                                        <p style={{ marginTop: "0.5rem", color: "#3b82f6", fontSize: "0.95rem" }}>
                                                            Regular monitoring during this period is essential.
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="row">
                                                <div className="col-md-6 mb-4">
                                                    <div style={{
                                                        background: "linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)",
                                                        padding: "1.5rem", borderRadius: "1.25rem", border: "2px solid #6ee7b7",
                                                        height: "100%"
                                                    }}>
                                                        <h5 style={{ color: "#065f46", marginBottom: "1rem", fontWeight: "700", fontSize: "1.2rem" }}>
                                                            🛡️ Prevention (Proactive)
                                                        </h5>
                                                        <p style={{ margin: 0, color: "#064e3b", fontSize: "1rem", lineHeight: "1.8" }}>
                                                            {pest.easyPrevention}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="col-md-6 mb-4">
                                                    <div style={{
                                                        background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)",
                                                        padding: "1.5rem", borderRadius: "1.25rem", border: "2px solid #fcd34d",
                                                        height: "100%"
                                                    }}>
                                                        <h5 style={{ color: "#92400e", marginBottom: "1rem", fontWeight: "700", fontSize: "1.2rem" }}>
                                                            💊 Control (Reactive)
                                                        </h5>
                                                        <p style={{ margin: 0, color: "#78350f", fontSize: "1rem", lineHeight: "1.8" }}>
                                                            {pest.control}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {pest.riskScore >= 70 && (
                                                <div style={{
                                                    background: "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)",
                                                    padding: "1.5rem", borderRadius: "1.25rem",
                                                    border: "3px solid #dc2626", marginTop: "1rem"
                                                }}>
                                                    <div style={{ display: "flex", alignItems: "flex-start", gap: "1.25rem" }}>
                                                        <div style={{ fontSize: "2.5rem" }}>⚠️</div>
                                                        <div>
                                                            <strong style={{ color: "#991b1b", fontSize: "1.2rem" }}>CRITICAL ALERT!</strong>
                                                            <p style={{ margin: "0.5rem 0 0 0", color: "#7f1d1d", lineHeight: "1.6", fontSize: "1.05rem" }}>
                                                                This pest is a major threat to {crop} in these conditions.
                                                                Inspect your crops immediately. If you see the symptoms described above,
                                                                start the control measures today to prevent sudden crop loss.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {!pestWarnings.length && !isLoading && (
                    <div style={{
                        background: "rgba(255, 255, 255, 0.95)", borderRadius: "1.5rem", padding: "4rem 2rem",
                        textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
                        border: "1px solid rgba(255, 255, 255, 0.5)"
                    }}>
                        <div style={{ fontSize: "5rem", marginBottom: "1.5rem" }}>🐛</div>
                        <h3 style={{ color: "#4b5563", fontWeight: "700", marginBottom: "1rem" }}>Identify Pests & Protect Crops</h3>
                        <p style={{ color: "#6b7280", fontSize: "1.1rem", maxWidth: "600px", margin: "0 auto" }}>
                            Select your state and crop to get expert advice on common pests,
                            their symptoms, and easy-to-follow control methods.
                        </p>
                    </div>
                )}
            </div>

            <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
};

export default PestWarning;
