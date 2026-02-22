import React, { useEffect, useState } from 'react';

const WeatherWidget = ({ location }) => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                setLoading(true);
                setError(null);

                // Using OpenWeatherMap API (you can also use WeatherAPI.com or other services)
                // For demo purposes, using a free API key - replace with your own
                const API_KEY = '895284fb2d2c50a520ea537456963d9c'; // Free tier API key
                const city = location || 'Delhi'; // Default to Delhi if no location

                const response = await fetch(
                    `https://api.openweathermap.org/data/2.5/weather?q=${city},IN&units=metric&appid=${API_KEY}`
                );

                if (!response.ok) {
                    throw new Error('Failed to fetch weather data');
                }

                const data = await response.json();
                setWeather(data);
                setLoading(false);
            } catch (err) {
                console.error('Weather fetch error:', err);
                setError(err.message);
                setLoading(false);
            }
        };

        fetchWeather();
        // Refresh weather every 10 minutes
        const interval = setInterval(fetchWeather, 600000);

        return () => clearInterval(interval);
    }, [location]);

    const getWeatherIcon = (weatherMain) => {
        const iconMap = {
            'Clear': 'bi-sun-fill text-warning',
            'Clouds': 'bi-cloud-fill text-secondary',
            'Rain': 'bi-cloud-rain-fill text-primary',
            'Drizzle': 'bi-cloud-drizzle-fill text-info',
            'Thunderstorm': 'bi-cloud-lightning-fill text-danger',
            'Snow': 'bi-cloud-snow-fill text-light',
            'Mist': 'bi-cloud-fog-fill text-muted',
            'Fog': 'bi-cloud-fog-fill text-muted',
            'Haze': 'bi-cloud-haze-fill text-muted'
        };
        return iconMap[weatherMain] || 'bi-cloud-fill text-secondary';
    };

    if (loading) {
        return (
            <div className="card border-0 shadow-sm h-100">
                <div className="card-body d-flex align-items-center justify-content-center">
                    <div className="spinner-border text-success" role="status">
                        <span className="visually-hidden">Loading weather...</span>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="card border-0 shadow-sm h-100">
                <div className="card-body d-flex align-items-center">
                    <div className="rounded-circle bg-danger bg-opacity-10 p-3 me-3">
                        <i className="bi bi-exclamation-triangle-fill text-danger fs-4"></i>
                    </div>
                    <div>
                        <h6 className="card-subtitle text-muted mb-1">Weather</h6>
                        <p className="mb-0 small text-danger">Unable to load weather</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!weather) return null;

    return (
        <div className="card border-0 shadow-sm h-100 weather-widget">
            <div className="card-body">
                <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                        <h6 className="text-muted mb-1">
                            <i className="bi bi-geo-alt-fill me-1"></i>
                            {weather.name}
                        </h6>
                        <p className="text-muted small mb-0">
                            <i className="bi bi-clock me-1"></i>
                            {new Date().toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: true
                            })}
                        </p>
                    </div>
                    <div className="text-end">
                        <i className={`${getWeatherIcon(weather.weather[0].main)} fs-1`}></i>
                    </div>
                </div>

                <div className="mb-3">
                    <h1 className="display-3 fw-bold mb-0">
                        {Math.round(weather.main.temp)}°
                        <span className="fs-4 text-muted">C</span>
                    </h1>
                    <p className="text-capitalize mb-0 fs-5">{weather.weather[0].description}</p>
                </div>

                <div className="row g-2 text-center">
                    <div className="col-4">
                        <div className="p-2 bg-light rounded">
                            <i className="bi bi-thermometer-half text-danger d-block mb-1"></i>
                            <small className="text-muted d-block">Feels Like</small>
                            <strong>{Math.round(weather.main.feels_like)}°C</strong>
                        </div>
                    </div>
                    <div className="col-4">
                        <div className="p-2 bg-light rounded">
                            <i className="bi bi-droplet-fill text-primary d-block mb-1"></i>
                            <small className="text-muted d-block">Humidity</small>
                            <strong>{weather.main.humidity}%</strong>
                        </div>
                    </div>
                    <div className="col-4">
                        <div className="p-2 bg-light rounded">
                            <i className="bi bi-wind text-info d-block mb-1"></i>
                            <small className="text-muted d-block">Wind</small>
                            <strong>{Math.round(weather.wind.speed * 3.6)} km/h</strong>
                        </div>
                    </div>
                </div>

                <div className="row g-2 text-center mt-2">
                    <div className="col-6">
                        <div className="p-2 bg-light rounded">
                            <i className="bi bi-arrow-up text-success d-block mb-1"></i>
                            <small className="text-muted d-block">Max Temp</small>
                            <strong>{Math.round(weather.main.temp_max)}°C</strong>
                        </div>
                    </div>
                    <div className="col-6">
                        <div className="p-2 bg-light rounded">
                            <i className="bi bi-arrow-down text-primary d-block mb-1"></i>
                            <small className="text-muted d-block">Min Temp</small>
                            <strong>{Math.round(weather.main.temp_min)}°C</strong>
                        </div>
                    </div>
                </div>

                {weather.rain && (
                    <div className="mt-2 p-2 bg-info bg-opacity-10 rounded text-center">
                        <i className="bi bi-cloud-rain-fill text-info me-1"></i>
                        <small className="text-info">
                            Rainfall: {weather.rain['1h'] || weather.rain['3h'] || 0} mm
                        </small>
                    </div>
                )}
            </div>

            <style jsx>{`
                .weather-widget {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                }
                .weather-widget .text-muted {
                    color: rgba(255, 255, 255, 0.8) !important;
                }
                .weather-widget .bg-light {
                    background-color: rgba(255, 255, 255, 0.2) !important;
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255, 255, 255, 0.3);
                }
                .weather-widget strong {
                    color: white;
                }
                .weather-widget small {
                    color: rgba(255, 255, 255, 0.9);
                }
            `}</style>
        </div>
    );
};

export default WeatherWidget;
