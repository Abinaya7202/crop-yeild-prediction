import React, { useState, useEffect } from "react";
import api from "../api/axios";

const SupportedCrops = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [selectedState, setSelectedState] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [cropData, setCropData] = useState({ stateCropMap: {}, cropInfo: {} });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setIsVisible(true);
        const fetchCrops = async () => {
            try {
                const res = await api.get("/crops");
                setCropData(res.data);
            } catch (err) {
                console.error("Error fetching crops:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCrops();
    }, []);

    const { stateCropMap, cropInfo } = cropData;

    const allCrops = Object.keys(cropInfo);

    const filteredStates = Object.keys(stateCropMap).filter(state =>
        state.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredCrops = selectedState
        ? stateCropMap[selectedState] || []
        : allCrops.filter(crop =>
            crop.toLowerCase().includes(searchQuery.toLowerCase())
        );

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8fafc' }}>
                <div className="spinner-border text-success" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(135deg, #f0fdf4 0%, #ffffff 50%, #eff6ff 100%)",
            paddingTop: "2rem", // Reduced for dashboard view
            paddingBottom: "4rem",
            position: "relative",
            overflow: "hidden"
        }}>
            {/* Floating Background Elements */}
            <div style={{
                position: "absolute",
                inset: 0,
                overflow: "hidden",
                pointerEvents: "none",
                opacity: 0.3
            }}>
                <div style={{
                    position: "absolute",
                    top: "10%",
                    left: "5%",
                    fontSize: "4rem",
                    animation: "float 3s ease-in-out infinite"
                }}>🌾</div>
                <div style={{
                    position: "absolute",
                    top: "20%",
                    right: "10%",
                    fontSize: "3rem",
                    animation: "float 4s ease-in-out infinite 1s"
                }}>🌽</div>
                <div style={{
                    position: "absolute",
                    bottom: "15%",
                    left: "15%",
                    fontSize: "3.5rem",
                    animation: "float 3.5s ease-in-out infinite 0.5s"
                }}>🥔</div>
                <div style={{
                    position: "absolute",
                    bottom: "25%",
                    right: "8%",
                    fontSize: "3rem",
                    animation: "float 4.5s ease-in-out infinite 2s"
                }}>🌻</div>
            </div>

            <div className="container-fluid" style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 1rem", position: "relative", zIndex: 1 }}>
                {/* Mobile Toggle Button (Optional if using Sidebar toggle in Dashboard) */}
                <div className="d-md-none mb-3 px-2 pt-2">
                    <button className="btn btn-success" onClick={() => window.history.back()}>
                        <i className="bi bi-arrow-left me-2"></i>Back
                    </button>
                </div>

                {/* Header */}
                <div style={{
                    textAlign: "center",
                    marginBottom: "2rem",
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? "translateY(0)" : "translateY(30px)",
                    transition: "all 1s ease"
                }}>
                    <div style={{
                        display: "inline-block",
                        marginBottom: "0.5rem"
                    }}>
                        <span style={{ fontSize: "3.5rem", animation: "bounce 2s ease-in-out infinite" }}>🌾</span>
                    </div>
                    <h1 style={{
                        fontSize: "calc(1.8rem + 1.5vw)",
                        fontWeight: "bold",
                        marginBottom: "0.5rem",
                        background: "linear-gradient(to right, #16a34a, #2563eb)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent"
                    }}>
                        Supported Crops
                    </h1>
                    <p style={{
                        fontSize: "1.1rem",
                        color: "#6b7280",
                        maxWidth: "700px",
                        margin: "0 auto",
                        padding: "0 1rem"
                    }}>
                        Explore our database of {allCrops.length} crops across {Object.keys(stateCropMap).length} states
                    </p>
                </div>

                {/* Search and Filter Section */}
                <div style={{
                    background: "white",
                    padding: "2rem",
                    borderRadius: "1.5rem",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                    marginBottom: "3rem",
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? "translateY(0)" : "translateY(30px)",
                    transition: "all 1s ease 0.2s"
                }}>
                    <div className="row g-4">
                        <div className="col-md-6">
                            <label style={{
                                display: "block",
                                marginBottom: "0.5rem",
                                fontWeight: "600",
                                color: "#374151",
                                fontSize: "0.95rem"
                            }}>
                                🔍 Search
                            </label>
                            <input
                                type="text"
                                placeholder="Search crops or states..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setSelectedState("");
                                }}
                                style={{
                                    width: "100%",
                                    padding: "0.875rem",
                                    borderRadius: "0.75rem",
                                    border: "2px solid #e5e7eb",
                                    fontSize: "1rem",
                                    transition: "all 0.3s ease"
                                }}
                            />
                        </div>

                        <div className="col-md-6">
                            <label style={{
                                display: "block",
                                marginBottom: "0.5rem",
                                fontWeight: "600",
                                color: "#374151",
                                fontSize: "0.95rem"
                            }}>
                                🗺️ Filter by State
                            </label>
                            <select
                                value={selectedState}
                                onChange={(e) => {
                                    setSelectedState(e.target.value);
                                    setSearchQuery("");
                                }}
                                style={{
                                    width: "100%",
                                    padding: "0.875rem",
                                    borderRadius: "0.75rem",
                                    border: "2px solid #e5e7eb",
                                    fontSize: "1rem",
                                    transition: "all 0.3s ease"
                                }}
                            >
                                <option value="">All States</option>
                                {filteredStates.map(state => (
                                    <option key={state} value={state}>{state}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {selectedState && (
                        <div style={{
                            marginTop: "1.5rem",
                            padding: "1rem",
                            background: "linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)",
                            borderRadius: "0.75rem",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center"
                        }}>
                            <span style={{ color: "#065f46", fontWeight: "600" }}>
                                Showing crops for: <strong>{selectedState}</strong>
                            </span>
                            <button
                                onClick={() => setSelectedState("")}
                                style={{
                                    padding: "0.5rem 1rem",
                                    background: "#16a34a",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "0.5rem",
                                    fontWeight: "600",
                                    cursor: "pointer"
                                }}
                            >
                                Clear Filter
                            </button>
                        </div>
                    )}
                </div>

                {/* Crops Grid */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(calc(100% - 2rem), 1fr))",
                    gap: "1rem",
                    marginBottom: "3rem"
                }} className="crops-grid">
                    {filteredCrops.map((crop, index) => (
                        <div
                            key={crop}
                            style={{
                                background: cropInfo[crop]?.color || "#f3f4f6",
                                padding: "1.5rem",
                                borderRadius: "1.25rem",
                                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                                transition: "all 0.3s ease",
                                opacity: isVisible ? 1 : 0,
                                transform: isVisible ? "translateY(0)" : "translateY(30px)",
                                transitionDelay: `${index * 0.05}s`,
                                cursor: "pointer",
                                textAlign: "center"
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = "translateY(-8px) scale(1.03)";
                                e.currentTarget.style.boxShadow = "0 20px 25px -5px rgba(0, 0, 0, 0.15)";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = "translateY(0) scale(1)";
                                e.currentTarget.style.boxShadow = "0 4px 6px -1px rgba(0, 0, 0, 0.1)";
                            }}
                        >
                            <div style={{
                                fontSize: "3rem",
                                marginBottom: "0.5rem",
                                animation: "bounce 2s ease-in-out infinite",
                                animationDelay: `${index * 0.1}s`
                            }}>
                                {cropInfo[crop]?.emoji || "🌱"}
                            </div>
                            <h3 style={{
                                fontSize: "1.2rem",
                                fontWeight: "bold",
                                color: "#1f2937",
                                marginBottom: "0.3rem",
                                textTransform: "capitalize"
                            }}>
                                {crop}
                            </h3>
                            <p style={{
                                color: "#6b7280",
                                fontSize: "0.85rem",
                                margin: 0,
                                lineHeight: "1.4"
                            }}>
                                {cropInfo[crop]?.desc || "Agricultural crop"}
                            </p>
                        </div>
                    ))}
                </div>

                {filteredCrops.length === 0 && (
                    <div style={{
                        textAlign: "center",
                        padding: "3rem",
                        background: "white",
                        borderRadius: "1.5rem",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                    }}>
                        <div style={{ fontSize: "5rem", marginBottom: "1rem" }}>🔍</div>
                        <h3 style={{ fontSize: "1.5rem", color: "#6b7280", fontWeight: "600" }}>
                            No crops found
                        </h3>
                        <p style={{ color: "#9ca3af" }}>Try adjusting your search or filter</p>
                    </div>
                )}

                {/* Summary Stats */}
                <div style={{
                    background: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
                    padding: "3rem",
                    borderRadius: "2rem",
                    color: "white",
                    textAlign: "center"
                }}>
                    <h2 style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "2rem" }}>
                        Platform Coverage
                    </h2>
                    <div className="row g-4">
                        <div className="col-md-4">
                            <div style={{ fontSize: "3.5rem", fontWeight: "bold", marginBottom: "0.5rem" }}>
                                {Object.keys(stateCropMap).length}
                            </div>
                            <div style={{ fontSize: "1.1rem", opacity: 0.9 }}>States Covered</div>
                        </div>
                        <div className="col-md-4">
                            <div style={{ fontSize: "3.5rem", fontWeight: "bold", marginBottom: "0.5rem" }}>
                                {allCrops.length}
                            </div>
                            <div style={{ fontSize: "1.1rem", opacity: 0.9 }}>Crop Types</div>
                        </div>
                        <div className="col-md-4">
                            <div style={{ fontSize: "3.5rem", fontWeight: "bold", marginBottom: "0.5rem" }}>
                                95%
                            </div>
                            <div style={{ fontSize: "1.1rem", opacity: 0.9 }}>Accuracy Rate</div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        input:focus, select:focus {
          outline: none;
        }

        @media (min-width: 576px) {
            .crops-grid {
                grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)) !important;
                gap: 1.5rem !important;
            }
        }
      `}</style>
        </div>
    );
};

export default SupportedCrops;
