import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const Home = () => {
    const [currentFeature, setCurrentFeature] = useState(0);
    const [isVisible, setIsVisible] = useState(false);

    const features = [
        {
            icon: "📊",
            title: "Yield Prediction",
            description: "Predict your crop yield based on soil type, weather conditions, and farming practices.",
            color: "#22c55e",
            image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&h=400&fit=crop"
        },
        {
            icon: "💰",
            title: "Live Market Prices",
            description: "Real-time market prices from Agmarknet 2.0 for better selling decisions.",
            color: "#3b82f6",
            image: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=600&h=400&fit=crop"
        },
        {
            icon: "🦠",
            title: "Disease Warning",
            description: "Early detection and prevention for common crop diseases based on climate conditions.",
            color: "#dc2626",
            image: "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=600&h=400&fit=crop"
        },
        {
            icon: "🐛",
            title: "Pest Warning",
            description: "Identify and control pests with easy-to-follow prevention strategies.",
            color: "#f59e0b",
            image: "https://images.unsplash.com/photo-1596733430284-f7437764b1a9?w=600&h=400&fit=crop"
        },
        {
            icon: "🧪",
            title: "Fertilizer Recommendation",
            description: "Get customized fertilizer schedules with basal and top dressing recommendations.",
            color: "#eab308",
            image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?w=600&h=400&fit=crop"
        },
        {
            icon: "💧",
            title: "Irrigation Management",
            description: "Complete water management guide with growth stage-wise irrigation schedules.",
            color: "#06b6d4",
            image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&h=400&fit=crop"
        }
    ];

    useEffect(() => {
        setIsVisible(true);
    }, []);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentFeature((p) => (p + 1) % features.length);
        }, 4000);
        return () => clearInterval(timer);
    }, [features.length]);

    return (
        <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f0fdf4 0%, #ffffff 50%, #eff6ff 100%)", overflowX: "hidden" }}>
            <div className="container-fluid px-4 py-4">


                {/* HERO SECTION */}
                <div className="text-center mb-5 mt-3">
                    <div style={{ fontSize: "4rem", animation: "hero-bounce 2s infinite ease-in-out" }}>
                        🌱
                    </div>
                    <h1
                        className="fw-bold text-success display-4 mb-3"
                        style={{
                            opacity: isVisible ? 1 : 0,
                            transform: isVisible ? "translateY(0)" : "translateY(20px)",
                            transition: "all 1s ease",
                            background: "linear-gradient(to right, #16a34a, #2563eb)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent"
                        }}
                    >
                        Crop Yield Prediction System
                    </h1>
                    <p className="lead text-muted mx-auto" style={{ maxWidth: "600px" }}>
                        Complete farm decision support system with market insights, disease prevention, and irrigation guidance.
                    </p>
                </div>

                {/* CAROUSEL SECTION */}
                <div className="row justify-content-center mb-5">
                    <div className="col-lg-10">
                        <div
                            style={{
                                height: "auto",
                                minHeight: "400px",
                                background: "white",
                                borderRadius: "2rem",
                                position: "relative",
                                overflow: "hidden",
                                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
                            }}
                        >
                            {features.map((f, i) => (
                                <div
                                    key={i}
                                    style={{
                                        position: i === currentFeature ? "relative" : "absolute",
                                        inset: 0,
                                        display: "flex",
                                        flexDirection: "row",
                                        flexWrap: "wrap",
                                        opacity: i === currentFeature ? 1 : 0,
                                        transform: i === currentFeature ? "translateX(0)" : (i < currentFeature ? "translateX(-15%)" : "translateX(15%)"),
                                        transition: "all 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
                                        visibility: i === currentFeature ? "visible" : "hidden",
                                        zIndex: i === currentFeature ? 1 : 0
                                    }}
                                >
                                    <div className="col-12 col-md-6 order-md-1" style={{ position: "relative" }}>
                                        <img
                                            src={f.image}
                                            alt={f.title}
                                            style={{
                                                width: "100%",
                                                height: "300px",
                                                objectFit: "cover",
                                                borderRight: "1px solid #f1f5f9"
                                            }}
                                            className="carousel-img"
                                        />
                                        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to right, transparent, rgba(22, 163, 74, 0.05))` }}></div>
                                    </div>
                                    <div className="col-12 col-md-6 order-md-2 d-flex flex-column justify-content-center align-items-center text-center p-4">
                                        <div
                                            style={{
                                                fontSize: "4rem",
                                                marginBottom: "1rem",
                                                animation: "pulse-icon 2.5s infinite ease-in-out"
                                            }}
                                        >
                                            {f.icon}
                                        </div>
                                        <h2 className="fw-bold mb-3" style={{ color: f.color }}>{f.title}</h2>
                                        <p className="text-muted px-lg-5 fs-5">{f.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* FEATURE CARDS */}
                <div className="row g-4 mb-5">
                    {features.map((feature, idx) => (
                        <div key={idx} className="col-md-6 col-lg-4">
                            <div 
                                className="card h-100 shadow border-0 rounded-4 p-3"
                                style={{ 
                                    background: "rgba(255,255,255,0.8)", 
                                    backdropFilter: "blur(10px)",
                                    transition: "all 0.3s ease",
                                    cursor: "pointer"
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = "translateY(-10px)";
                                    e.currentTarget.style.boxShadow = "0 20px 40px -10px rgba(0,0,0,0.2)";
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = "translateY(0)";
                                    e.currentTarget.style.boxShadow = "";
                                }}
                            >
                                <div className="card-body text-center">
                                    <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>
                                        {feature.icon}
                                    </div>
                                    <h5 className="card-title fw-bold mb-2" style={{ color: feature.color }}>
                                        {feature.title}
                                    </h5>
                                    <p className="card-text text-muted small">
                                        {feature.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ACCESS PORTALS SECTION */}
                <div className="row g-4 justify-content-center mt-4">
                    <div className="col-md-5">
                        <div className="card h-100 shadow border-0 rounded-4 text-center p-4" style={{ background: "rgba(255,255,255,0.7)", backdropFilter: "blur(10px)" }}>
                            <div className="card-body">
                                <div className="mb-4 text-success">
                                    <i className="bi bi-person-workspace" style={{ fontSize: '3rem' }}></i>
                                </div>
                                <h3 className="card-title fw-bold">Farmer Portal</h3>
                                <p className="text-muted mb-4">
                                    Access yield predictions, market prices, disease warnings, and irrigation guidance.
                                </p>
                                <Link to="/login" className="btn btn-success btn-lg px-5 rounded-pill shadow-sm">Get Started →</Link>
                                <div className="mt-3">
                                    <small className="text-muted">New user? <Link to="/register" className="text-success text-decoration-none fw-bold">Create account</Link></small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-5">
                        <div className="card h-100 shadow border-0 rounded-4 text-center p-4" style={{ background: "rgba(255,255,255,0.7)", backdropFilter: "blur(10px)" }}>
                            <div className="card-body">
                                <div className="mb-4 text-danger">
                                    <i className="bi bi-shield-lock" style={{ fontSize: '3rem' }}></i>
                                </div>
                                <h3 className="card-title fw-bold">Admin Portal</h3>
                                <p className="text-muted mb-4">
                                    Administrative tools for system management and reporting.
                                </p>
                                <Link to="/admin/login" className="btn btn-outline-danger btn-lg px-5 rounded-pill">Admin Login</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 🔥 CUSTOM STYLES & ANIMATIONS */}
            <style>{`
                @keyframes hero-bounce {
                    0%, 100% { transform: translateY(0) rotate(0); }
                    50% { transform: translateY(-15px) rotate(5deg); }
                }

                @keyframes pulse-icon {
                    0%, 100% { transform: scale(1); filter: drop-shadow(0 0 0px transparent); }
                    50% { transform: scale(1.1); filter: drop-shadow(0 0 10px rgba(0,0,0,0.1)); }
                }

                .carousel-img {
                   height: 300px !important;
                }

                @media (min-width: 768px) {
                    .carousel-img {
                        height: 400px !important;
                    }
                }

                .card {
                    transition: transform 0.3s ease, box-shadow 0.3s ease;
                }
            `}</style>
        </div>
    );
};

export default Home;