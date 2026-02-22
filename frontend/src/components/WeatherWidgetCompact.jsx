import React, { useEffect, useState } from 'react';

const WeatherWidgetCompact = ({ location }) => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                const API_KEY = '895284fb2d2c50a520ea537456963d9c';
                const city = location || 'Delhi';

                const response = await fetch(
                    `https://api.openweathermap.org/data/2.5/weather?q=${city},IN&units=metric&appid=${API_KEY}`
                );

                if (response.ok) {
                    const data = await response.json();
                    setWeather(data);
                }
                setLoading(false);
            } catch (err) {
                console.error('Weather fetch error:', err);
                setLoading(false);
            }
        };

        fetchWeather();
        const interval = setInterval(fetchWeather, 600000); // Refresh every 10 minutes
        return () => clearInterval(interval);
    }, [location]);

    const getWeatherIcon = (weatherMain) => {
        const iconMap = {
            'Clear': 'bi-sun-fill',
            'Clouds': 'bi-cloud-fill',
            'Rain': 'bi-cloud-rain-fill',
            'Drizzle': 'bi-cloud-drizzle-fill',
            'Thunderstorm': 'bi-cloud-lightning-fill',
            'Snow': 'bi-cloud-snow-fill',
            'Mist': 'bi-cloud-fog-fill',
            'Fog': 'bi-cloud-fog-fill',
            'Haze': 'bi-cloud-haze-fill'
        };
        return iconMap[weatherMain] || 'bi-cloud-fill';
    };

    if (loading || !weather) {
        return (
            <div className="p-3 bg-white bg-opacity-10 rounded">
                <div className="d-flex align-items-center">
                    <div className="spinner-border spinner-border-sm text-white me-2" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <small className="text-white">Loading weather...</small>
                </div>
            </div>
        );
    }

    return (
        <div className="p-3 bg-white bg-opacity-10 rounded">
            <div className="d-flex justify-content-between align-items-center mb-2">
                <div>
                    <small className="text-white opacity-75 d-block">
                        <i className="bi bi-geo-alt-fill me-1"></i>
                        {weather.name}
                    </small>
                    <h4 className="text-white mb-0 fw-bold">
                        {Math.round(weather.main.temp)}°C
                    </h4>
                </div>
                <i className={`${getWeatherIcon(weather.weather[0].main)} text-white fs-1 opacity-75`}></i>
            </div>
            <div className="d-flex justify-content-between text-white small">
                <span>
                    <i className="bi bi-droplet-fill me-1"></i>
                    {weather.main.humidity}%
                </span>
                <span>
                    <i className="bi bi-wind me-1"></i>
                    {Math.round(weather.wind.speed * 3.6)} km/h
                </span>
            </div>
        </div>
    );
};

export default WeatherWidgetCompact;
