import React, { useState, useEffect } from "react";
import api from "../api/axios";

const DiseaseWarning = () => {
    const [state, setState] = useState("");
    const [crop, setCrop] = useState("");
    const [season, setSeason] = useState("");
    const [crops, setCrops] = useState([]);
    const [temperature, setTemperature] = useState("");
    const [humidity, setHumidity] = useState("");
    const [selectedDisease, setSelectedDisease] = useState(null);
    const [diseaseWarnings, setDiseaseWarnings] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [dataLoading, setDataLoading] = useState(true);

    const [stateCropMap, setStateCropMap] = useState({});
    const [allCROP_DISEASES, setAllCROP_DISEASES] = useState({});

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const [cropsRes, diseasesRes] = await Promise.all([
                    api.get("/crops"),
                    api.get("/diseases/data")
                ]);

                setStateCropMap(cropsRes.data.stateCropMap);
                setAllCROP_DISEASES(diseasesRes.data.diseaseData);
            } catch (err) {
                console.error("Error fetching disease data:", err);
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

    const checkDiseaseRisk = () => {
        if (!state || !crop) {
            alert("Please select State and Crop");
            return;
        }

        setIsLoading(true);
        const diseases = allCROP_DISEASES[crop.toLowerCase()] || [];
        const temp = parseFloat(temperature) || 25;
        const hum = parseFloat(humidity) || 70;

        const warnings = diseases.map(disease => {
            const tempRangeMatch = disease.tempRange.match(/(\d+)-(\d+)/);
            const humRangeMatch = disease.humidityRange.match(/>(\d+)|<(\d+)|(\d+)-(\d+)/);

            let tempRisk = false;
            let humRisk = false;

            if (tempRangeMatch) {
                const minTemp = parseFloat(tempRangeMatch[1]);
                const maxTemp = parseFloat(tempRangeMatch[2]);
                tempRisk = temp >= minTemp && temp <= maxTemp;
            }

            if (humRangeMatch) {
                if (disease.humidityRange.includes('>')) {
                    const minHum = parseFloat(humRangeMatch[1]);
                    humRisk = hum > minHum;
                } else if (disease.humidityRange.includes('<')) {
                    const maxHum = parseFloat(humRangeMatch[2]);
                    humRisk = hum < maxHum;
                } else if (humRangeMatch[3] && humRangeMatch[4]) {
                    const minH = parseFloat(humRangeMatch[3]);
                    const maxH = parseFloat(humRangeMatch[4]);
                    humRisk = hum >= minH && hum <= maxH;
                }
            }

            const isAtRisk = tempRisk && humRisk;

            return {
                ...disease,
                isAtRisk,
                currentTemp: temp,
                currentHumidity: hum,
                riskScore: isAtRisk ? (disease.severity === 'High' ? 90 : disease.severity === 'Medium' ? 60 : 30) : 20
            };
        });

        warnings.sort((a, b) => b.riskScore - a.riskScore);
        setDiseaseWarnings(warnings);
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
                <div className="spinner-border text-warning" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    const indianStates = Object.keys(stateCropMap);

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #fef3c7 0%, #fecaca 100%)",
            padding: "2rem 1rem",
            position: "relative",
            overflow: "hidden"
        }}>
            <div style={{
                position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
                backgroundImage: "url('https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=1200&h=800&fit=crop')",
                backgroundSize: "cover", backgroundPosition: "center",
                opacity: 0.03, zIndex: 0
            }}></div>

            <div style={{ maxWidth: "1200px", margin: "0 auto", position: "relative", zIndex: 1 }}>
                {/* Header Card */}
                <div style={{
                    background: "rgba(255, 255, 255, 0.95)", backdropFilter: "blur(10px)",
                    borderRadius: "1.5rem", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
                    padding: "2rem", marginBottom: "2rem", border: "1px solid rgba(255, 255, 255, 0.5)",
                    textAlign: "center"
                }}>
                    <h2 style={{
                        fontSize: "2.5rem", fontWeight: "bold",
                        background: "linear-gradient(to right, #dc2626, #f59e0b)",
                        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                        marginBottom: "0.5rem"
                    }}>
                        🦠 Disease Warning System
                    </h2>
                    <p style={{ color: "#6b7280", fontSize: "1.1rem" }}>
                        Early detection and prevention for crop diseases
                    </p>
                </div>

                {/* Input Form */}
                <div style={{
                    background: "rgba(255, 255, 255, 0.95)", backdropFilter: "blur(10px)",
                    borderRadius: "1.5rem", boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
                    padding: "2rem", marginBottom: "2rem", border: "1px solid rgba(255, 255, 255, 0.5)"
                }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.5rem", marginBottom: "1.5rem" }}>
                        <div>
                            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#374151" }}>
                                🗺️ State
                            </label>
                            <select
                                className="form-select"
                                value={state}
                                onChange={e => setState(e.target.value)}
                                style={{ padding: "0.875rem 1rem", borderRadius: "0.75rem", border: "2px solid #e5e7eb" }}
                            >
                                <option value="">Select State</option>
                                {indianStates.map((s, i) => <option key={i} value={s}>{s}</option>)}
                            </select>
                        </div>

                        <div>
                            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#374151" }}>
                                🌱 Crop
                            </label>
                            <select
                                className="form-select"
                                value={crop}
                                onChange={e => setCrop(e.target.value)}
                                disabled={!state}
                                style={{ padding: "0.875rem 1rem", borderRadius: "0.75rem", border: "2px solid #e5e7eb", opacity: !state ? 0.6 : 1 }}
                            >
                                <option value="">Select Crop</option>
                                {crops.map((c, i) => <option key={i} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                            </select>
                        </div>

                        <div>
                            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#374151" }}>
                                🌤️ Season
                            </label>
                            <select
                                className="form-select"
                                value={season}
                                onChange={e => setSeason(e.target.value)}
                                style={{ padding: "0.875rem 1rem", borderRadius: "0.75rem", border: "2px solid #e5e7eb" }}
                            >
                                <option value="">Select Season</option>
                                <option value="Kharif">Kharif (Monsoon)</option>
                                <option value="Rabi">Rabi (Winter)</option>
                                <option value="Zaid">Zaid (Summer)</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.5rem", marginBottom: "2rem" }}>
                        <div>
                            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#374151" }}>
                                🌡️ Temperature (°C)
                            </label>
                            <input
                                className="form-control"
                                type="number"
                                placeholder="e.g. 25"
                                value={temperature}
                                onChange={e => setTemperature(e.target.value)}
                                style={{ padding: "0.875rem 1rem", borderRadius: "0.75rem", border: "2px solid #e5e7eb" }}
                            />
                        </div>

                        <div>
                            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#374151" }}>
                                💧 Humidity (%)
                            </label>
                            <input
                                className="form-control"
                                type="number"
                                placeholder="e.g. 70"
                                value={humidity}
                                onChange={e => setHumidity(e.target.value)}
                                style={{ padding: "0.875rem 1rem", borderRadius: "0.75rem", border: "2px solid #e5e7eb" }}
                            />
                        </div>
                    </div>

                    <button
                        className="btn w-100"
                        onClick={checkDiseaseRisk}
                        disabled={isLoading}
                        style={{
                            background: "linear-gradient(to right, #dc2626, #f59e0b)",
                            color: "white", padding: "1rem", borderRadius: "0.75rem",
                            border: "none", fontWeight: "600", fontSize: "1.05rem",
                            transition: "all 0.3s ease",
                            boxShadow: "0 4px 15px rgba(220, 38, 38, 0.3)"
                        }}
                    >
                        {isLoading ? "Analyzing..." : "🔍 Check Disease Risk"}
                    </button>
                </div>

                {/* Disease Warnings */}
                {diseaseWarnings.length > 0 && (
                    <div style={{ animation: "slideUp 0.5s ease-out" }}>
                        {diseaseWarnings.map((disease, idx) => {
                            const badge = getRiskBadge(disease.riskScore);
                            return (
                                <div key={idx} style={{
                                    background: "rgba(255, 255, 255, 0.95)",
                                    borderRadius: "1.5rem",
                                    padding: "1.5rem",
                                    marginBottom: "1.5rem",
                                    border: `3px solid ${getRiskColor(disease.riskScore)}`,
                                    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.15)",
                                    cursor: "pointer",
                                    transition: "all 0.3s ease"
                                }}
                                    onClick={() => setSelectedDisease(selectedDisease === idx ? null : idx)}
                                >
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <div>
                                            <h4 style={{ margin: "0 0 0.5rem 0", fontSize: "1.4rem", fontWeight: "700", color: "#1f2937" }}>
                                                {disease.isAtRisk ? "⚠️" : "ℹ️"} {disease.name}
                                            </h4>
                                            <p style={{ margin: 0, color: "#6b7280", fontSize: "0.9rem" }}>
                                                <strong>Pathogen:</strong> {disease.pathogen} ({disease.type})
                                            </p>
                                        </div>
                                        <div style={{ textAlign: "right" }}>
                                            <span style={{
                                                padding: "0.5rem 1rem",
                                                borderRadius: "2rem",
                                                backgroundColor: badge.bg,
                                                color: badge.color,
                                                fontWeight: "700",
                                                fontSize: "0.9rem"
                                            }}>
                                                {badge.text} Risk
                                            </span>
                                            <div style={{ marginTop: "0.5rem", fontSize: "0.85rem", color: "#6b7280" }}>
                                                Severity: <strong>{disease.severity}</strong>
                                            </div>
                                        </div>
                                    </div>

                                    {selectedDisease === idx && (
                                        <div style={{
                                            marginTop: "1.5rem",
                                            paddingTop: "1.5rem",
                                            borderTop: "2px solid #e5e7eb"
                                        }}>
                                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
                                                <div style={{ marginBottom: "1.5rem" }}>
                                                    <h5 style={{ color: "#dc2626", marginBottom: "0.75rem", fontWeight: "700" }}>
                                                        🔴 Symptoms
                                                    </h5>
                                                    <ul style={{ paddingLeft: "1.25rem", margin: 0 }}>
                                                        {disease.symptoms.map((symptom, i) => (
                                                            <li key={i} style={{ marginBottom: "0.5rem", color: "#374151" }}>{symptom}</li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                <div style={{ marginBottom: "1.5rem" }}>
                                                    <h5 style={{ color: "#16a34a", marginBottom: "0.75rem", fontWeight: "700" }}>
                                                        🛡️ Prevention & Control
                                                    </h5>
                                                    <ul style={{ paddingLeft: "1.25rem", margin: 0 }}>
                                                        {disease.prevention.map((measure, i) => (
                                                            <li key={i} style={{ marginBottom: "0.5rem", color: "#374151" }}>{measure}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </div>

                                            <div style={{
                                                background: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
                                                padding: "1rem",
                                                borderRadius: "0.75rem",
                                                marginTop: "1rem",
                                                display: "grid",
                                                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                                                gap: "1rem"
                                            }}>
                                                <div>
                                                    <strong style={{ color: "#374151" }}>🌡️ Temperature Range:</strong>
                                                    <div style={{ color: "#6b7280" }}>{disease.tempRange}</div>
                                                </div>
                                                <div>
                                                    <strong style={{ color: "#374151" }}>💧 Humidity Range:</strong>
                                                    <div style={{ color: "#6b7280" }}>{disease.humidityRange}</div>
                                                </div>
                                                <div>
                                                    <strong style={{ color: "#374151" }}>📊 Possibility:</strong>
                                                    <div style={{ color: "#6b7280" }}>{disease.possibility}</div>
                                                </div>
                                            </div>

                                            {disease.isAtRisk && (
                                                <div style={{
                                                    background: "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)",
                                                    padding: "1rem",
                                                    borderRadius: "0.75rem",
                                                    marginTop: "1rem",
                                                    border: "2px solid #fca5a5"
                                                }}>
                                                    <strong style={{ color: "#991b1b" }}>⚠️ WARNING:</strong>
                                                    <span style={{ color: "#7f1d1d", marginLeft: "0.5rem" }}>
                                                        Current conditions (Temp: {disease.currentTemp}°C, Humidity: {disease.currentHumidity}%)
                                                        are favorable for this disease. Take immediate preventive measures!
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {diseaseWarnings.length === 0 && (
                    <div style={{
                        background: "rgba(255, 255, 255, 0.95)", borderRadius: "1.5rem", padding: "3rem",
                        textAlign: "center", boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1)"
                    }}>
                        <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>🌾</div>
                        <h3 style={{ color: "#6b7280" }}>Select crop and enter climate data to check risk</h3>
                        <p style={{ color: "#9ca3af" }}>We'll analyze the probability of common crop diseases</p>
                    </div>
                )}
            </div>

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default DiseaseWarning;
