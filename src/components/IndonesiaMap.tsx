import { useState } from 'react';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import type { Feature, Geometry } from 'geojson';

// Simplified Indonesia provinces GeoJSON (main islands)
const indonesiaProvinces = {
    type: 'FeatureCollection',
    features: [
        { type: 'Feature', properties: { name: 'DKI Jakarta', rating: 3.2, id: 'jakarta' }, geometry: { type: 'Point', coordinates: [106.845, -6.2088] } },
        { type: 'Feature', properties: { name: 'Jawa Barat', rating: 2.8, id: 'jabar' }, geometry: { type: 'Point', coordinates: [107.6191, -6.9175] } },
        { type: 'Feature', properties: { name: 'Jawa Tengah', rating: 3.5, id: 'jateng' }, geometry: { type: 'Point', coordinates: [110.4203, -7.1508] } },
        { type: 'Feature', properties: { name: 'Jawa Timur', rating: 3.7, id: 'jatim' }, geometry: { type: 'Point', coordinates: [112.7508, -7.2575] } },
        { type: 'Feature', properties: { name: 'Banten', rating: 2.5, id: 'banten' }, geometry: { type: 'Point', coordinates: [106.1503, -6.4058] } },
        { type: 'Feature', properties: { name: 'Yogyakarta', rating: 4.2, id: 'yogya' }, geometry: { type: 'Point', coordinates: [110.3695, -7.7956] } },
        { type: 'Feature', properties: { name: 'Sumatera Utara', rating: 2.9, id: 'sumut' }, geometry: { type: 'Point', coordinates: [98.6722, 3.5952] } },
        { type: 'Feature', properties: { name: 'Sumatera Barat', rating: 3.3, id: 'sumbar' }, geometry: { type: 'Point', coordinates: [100.3543, -0.9471] } },
        { type: 'Feature', properties: { name: 'Riau', rating: 2.6, id: 'riau' }, geometry: { type: 'Point', coordinates: [101.4478, 0.5071] } },
        { type: 'Feature', properties: { name: 'Kalimantan Timur', rating: 3.1, id: 'kaltim' }, geometry: { type: 'Point', coordinates: [116.4194, 0.4387] } },
        { type: 'Feature', properties: { name: 'Sulawesi Selatan', rating: 3.0, id: 'sulsel' }, geometry: { type: 'Point', coordinates: [119.4328, -5.1477] } },
        { type: 'Feature', properties: { name: 'Bali', rating: 4.0, id: 'bali' }, geometry: { type: 'Point', coordinates: [115.1889, -8.4095] } },
        { type: 'Feature', properties: { name: 'Papua', rating: 2.2, id: 'papua' }, geometry: { type: 'Point', coordinates: [138.0, -4.0] } },
    ],
};

const getRatingColor = (rating: number) => {
    if (rating >= 4) return '#22c55e';
    if (rating >= 3) return '#eab308';
    if (rating >= 2) return '#f97316';
    return '#ef4444';
};

const IndonesiaMap = () => {
    const [selectedProvince, setSelectedProvince] = useState<string | null>(null);

    const onEachFeature = (feature: Feature<Geometry, { name: string; rating: number; id: string }>, layer: L.Layer) => {
        const { name, rating } = feature.properties;

        layer.on({
            click: () => setSelectedProvince(feature.properties.id),
            mouseover: (e) => {
                const target = e.target;
                target.setStyle({ fillOpacity: 0.9 });
            },
            mouseout: (e) => {
                const target = e.target;
                target.setStyle({ fillOpacity: 0.7 });
            },
        });

        layer.bindTooltip(`${name}: ${rating.toFixed(1)} ⭐`, { permanent: false, direction: 'top' });
    };

    const pointToLayer = (feature: Feature<Geometry, { name: string; rating: number }>, latlng: L.LatLng) => {
        const rating = feature.properties.rating;
        return L.circleMarker(latlng, {
            radius: 15,
            fillColor: getRatingColor(rating),
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.7,
        });
    };

    const selectedData = indonesiaProvinces.features.find(f => f.properties.id === selectedProvince);

    return (
        <div className="indonesia-map-container">
            <div className="map-header">
                <h3>🗺️ Peta Rating Pemerintah Daerah</h3>
                <p>Klik provinsi untuk melihat detail</p>
            </div>

            <div className="map-wrapper">
                <MapContainer
                    center={[-2.5, 118]}
                    zoom={5}
                    style={{ height: '400px', width: '100%', borderRadius: '12px' }}
                    scrollWheelZoom={false}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <GeoJSON
                        data={indonesiaProvinces as any}
                        pointToLayer={pointToLayer as any}
                        onEachFeature={onEachFeature as any}
                    />
                </MapContainer>
            </div>

            {/* Legend */}
            <div className="map-legend">
                <div className="legend-item"><span className="dot" style={{ background: '#22c55e' }}></span> Sangat Baik (4+)</div>
                <div className="legend-item"><span className="dot" style={{ background: '#eab308' }}></span> Cukup (3-4)</div>
                <div className="legend-item"><span className="dot" style={{ background: '#f97316' }}></span> Kurang (2-3)</div>
                <div className="legend-item"><span className="dot" style={{ background: '#ef4444' }}></span> Buruk (&lt;2)</div>
            </div>

            {/* Selected Province Info */}
            {selectedData && (
                <div className="province-info">
                    <h4>{selectedData.properties.name}</h4>
                    <div className="rating-display">
                        <span className="big-rating">{selectedData.properties.rating.toFixed(1)}</span>
                        <span className="star">⭐</span>
                    </div>
                    <Link to={`/lembaga`} className="btn btn-primary btn-sm">
                        Lihat Lembaga Terkait →
                    </Link>
                </div>
            )}

            <style>{`
        .indonesia-map-container { background: var(--surface); border-radius: var(--radius-xl); padding: var(--space-6); box-shadow: var(--shadow-md); }
        .map-header { margin-bottom: var(--space-4); }
        .map-header h3 { font-size: var(--text-xl); margin-bottom: var(--space-1); }
        .map-header p { color: var(--text-secondary); font-size: var(--text-sm); }
        .map-wrapper { border-radius: var(--radius-xl); overflow: hidden; border: 1px solid var(--border); }
        .map-legend { display: flex; gap: var(--space-4); margin-top: var(--space-4); flex-wrap: wrap; justify-content: center; }
        .legend-item { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); }
        .dot { width: 12px; height: 12px; border-radius: 50%; }
        .province-info { margin-top: var(--space-4); padding: var(--space-4); background: var(--primary-50); border-radius: var(--radius-lg); text-align: center; }
        .province-info h4 { margin-bottom: var(--space-2); }
        .rating-display { display: flex; align-items: center; justify-content: center; gap: var(--space-2); margin-bottom: var(--space-3); }
        .big-rating { font-size: var(--text-3xl); font-weight: 700; color: var(--primary-700); }
        .star { font-size: 1.5rem; }
        .btn-sm { padding: var(--space-2) var(--space-4); font-size: var(--text-sm); }
      `}</style>
        </div>
    );
};

export default IndonesiaMap;
