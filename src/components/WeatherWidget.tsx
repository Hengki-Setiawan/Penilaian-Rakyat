import { useEffect, useState } from 'react';
import { Cloud, Sun, CloudRain, Droplets, Wind } from 'lucide-react';

interface WeatherData {
    temperature: number;
    humidity: number;
    windSpeed: number;
    weatherCode: number;
}

const getWeatherIcon = (code: number) => {
    if (code === 0) return <Sun size={32} color="#f59e0b" />;
    if (code <= 3) return <Cloud size={32} color="#6b7280" />;
    if (code >= 51 && code <= 67) return <CloudRain size={32} color="#3b82f6" />;
    if (code >= 80) return <CloudRain size={32} color="#1d4ed8" />;
    return <Cloud size={32} color="#9ca3af" />;
};

const getWeatherDesc = (code: number) => {
    if (code === 0) return 'Cerah';
    if (code <= 3) return 'Berawan';
    if (code >= 51 && code <= 55) return 'Gerimis';
    if (code >= 61 && code <= 67) return 'Hujan';
    if (code >= 80) return 'Hujan Lebat';
    return 'Berawan';
};

const WeatherWidget = () => {
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                // Jakarta coordinates
                const res = await fetch(
                    'https://api.open-meteo.com/v1/forecast?latitude=-6.2088&longitude=106.8456&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code'
                );
                const data = await res.json();

                setWeather({
                    temperature: Math.round(data.current.temperature_2m),
                    humidity: data.current.relative_humidity_2m,
                    windSpeed: Math.round(data.current.wind_speed_10m),
                    weatherCode: data.current.weather_code,
                });
            } catch (err) {
                console.error('Weather fetch error:', err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchWeather();
    }, []);

    if (loading) {
        return (
            <div className="weather-widget loading">
                <div className="spinner-small"></div>
                <span>Memuat cuaca...</span>
            </div>
        );
    }

    if (error || !weather) {
        return (
            <div className="weather-widget error">
                <Cloud size={24} />
                <span>Data cuaca tidak tersedia</span>
            </div>
        );
    }

    return (
        <div className="weather-widget">
            <div className="weather-main">
                {getWeatherIcon(weather.weatherCode)}
                <div className="weather-temp">
                    <span className="temp-value">{weather.temperature}°C</span>
                    <span className="temp-desc">{getWeatherDesc(weather.weatherCode)}</span>
                </div>
            </div>
            <div className="weather-location">📍 Jakarta, Indonesia</div>
            <div className="weather-details">
                <div className="detail-item">
                    <Droplets size={16} />
                    <span>{weather.humidity}%</span>
                </div>
                <div className="detail-item">
                    <Wind size={16} />
                    <span>{weather.windSpeed} km/h</span>
                </div>
            </div>

            <style>{`
        .weather-widget { background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; border-radius: var(--radius-xl); padding: var(--space-4); min-width: 200px; }
        .weather-widget.loading, .weather-widget.error { display: flex; align-items: center; gap: var(--space-2); justify-content: center; min-height: 100px; }
        .weather-main { display: flex; align-items: center; gap: var(--space-3); margin-bottom: var(--space-2); }
        .weather-temp { display: flex; flex-direction: column; }
        .temp-value { font-size: var(--text-2xl); font-weight: 700; }
        .temp-desc { font-size: var(--text-sm); opacity: 0.9; }
        .weather-location { font-size: var(--text-xs); opacity: 0.8; margin-bottom: var(--space-3); }
        .weather-details { display: flex; gap: var(--space-4); padding-top: var(--space-3); border-top: 1px solid rgba(255,255,255,0.2); }
        .detail-item { display: flex; align-items: center; gap: var(--space-1); font-size: var(--text-sm); }
        .spinner-small { width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
        </div>
    );
};

export default WeatherWidget;
