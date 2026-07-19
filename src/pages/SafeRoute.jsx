import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useComplaints } from '../context/ComplaintContext';

// Fix leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const LANDMARKS = {
  'Gateway of India': { lat: 18.9580, lng: 72.8355 },
  'Bandra Bandstand': { lat: 19.0596, lng: 72.8295 },
  'Worli Seaface': { lat: 19.0164, lng: 72.8169 },
  'Dadar Circle': { lat: 19.0186, lng: 72.8478 },
  'Andheri Station': { lat: 19.1136, lng: 72.8697 },
  'Malad West': { lat: 19.1847, lng: 72.8364 },
  'CST Mumbai': { lat: 18.9675, lng: 72.8194 },
  'Marine Drive': { lat: 18.9520, lng: 72.8297 },
};

function createRouteIcon(type) {
  let html;
  if (type === 'start') {
    html = '<div style="background-color: #10b981; width: 32px; height: 32px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; font-size: 18px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">🟢</div>';
  } else if (type === 'end') {
    html = '<div style="background-color: #dc2626; width: 32px; height: 32px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; font-size: 18px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">🔴</div>';
  } else {
    html = '<div style="background-color: #ef4444; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>';
  }
  return L.divIcon({
    html,
    iconSize: type === 'unsafe' ? [28, 28] : [38, 38],
    className: 'custom-icon',
  });
}

function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function SafeRoute() {
  const { complaints } = useComplaints();
  const [startLocation, setStartLocation] = useState('');
  const [endLocation, setEndLocation] = useState('');
  const [routeInfo, setRouteInfo] = useState(null);

  const unsafeZones = useMemo(() => {
    return complaints.filter(c => c.category === 'Unsafe Area' || c.category === 'Poor Lighting');
  }, [complaints]);

  const handleFindRoute = () => {
    if (!startLocation || !endLocation) {
      alert('Please select both start and end locations');
      return;
    }

    if (startLocation === endLocation) {
      alert('Start and end locations must be different');
      return;
    }

    const start = LANDMARKS[startLocation];
    const end = LANDMARKS[endLocation];

    // Calculate distance
    const distance = calculateDistance(start.lat, start.lng, end.lat, end.lng);

    // Count unsafe zones near the direct route (simplified)
    const directRouteUnsafe = unsafeZones.filter(zone => {
      const minLat = Math.min(start.lat, end.lat);
      const maxLat = Math.max(start.lat, end.lat);
      const minLng = Math.min(start.lng, end.lng);
      const maxLng = Math.max(start.lng, end.lng);

      // Simple bounding box check
      return (
        zone.latitude >= minLat - 0.01 &&
        zone.latitude <= maxLat + 0.01 &&
        zone.longitude >= minLng - 0.01 &&
        zone.longitude <= maxLng + 0.01
      );
    });

    const safetyScore = 100 - directRouteUnsafe.length * 5; // Simplified scoring

    setRouteInfo({
      startName: startLocation,
      endName: endLocation,
      startCoords: start,
      endCoords: end,
      distance: distance.toFixed(2),
      unsafeZonesFound: directRouteUnsafe.length,
      safetyScore: Math.max(0, safetyScore),
      avoidZones: directRouteUnsafe,
      recommendedZones: directRouteUnsafe.length > 0
        ? `Avoid ${directRouteUnsafe.length} flagged zones on direct route. Consider public transport or alternate roads in South Mumbai area.`
        : `Route is generally safe. ${unsafeZones.length} safety issues reported in wider area but none on direct path.`,
    });
  };

  const mumbaiCenter = [19.0760, 72.8777];

  return (
    <div className="min-h-screen bg-gradient-to-b from-govt-blue-light to-blue-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-govt-blue mb-2">Safe Route Recommendation</h1>
          <p className="text-gray-600">Find safer routes avoiding reported unsafe zones</p>
        </div>

        {/* Route Selection */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h3 className="font-bold text-govt-blue text-lg mb-4">Select Your Route</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-gray-700 font-bold mb-2">Start Location</label>
              <select
                value={startLocation}
                onChange={(e) => setStartLocation(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-govt-blue"
              >
                <option value="">Select start point</option>
                {Object.keys(LANDMARKS).map(landmark => (
                  <option key={landmark} value={landmark}>{landmark}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-2">End Location</label>
              <select
                value={endLocation}
                onChange={(e) => setEndLocation(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-govt-blue"
              >
                <option value="">Select end point</option>
                {Object.keys(LANDMARKS).map(landmark => (
                  <option key={landmark} value={landmark}>{landmark}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={handleFindRoute}
                className="w-full bg-govt-green hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition"
              >
                🗺️ Find Safe Route
              </button>
            </div>
          </div>
        </div>

        {/* Route Information */}
        {routeInfo && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Route Details */}
            <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
              <h3 className="font-bold text-govt-blue text-lg mb-4">Route Details</h3>
              <div className="space-y-4">
                <div className="border-l-4 border-govt-green pl-4">
                  <p className="text-sm text-gray-600">From</p>
                  <p className="font-bold text-lg">{routeInfo.startName}</p>
                </div>

                <div className="flex items-center justify-center py-2">
                  <div className="border-t-2 border-gray-300 flex-1"></div>
                  <p className="mx-3 text-gray-500 text-sm">{routeInfo.distance} km</p>
                  <div className="border-t-2 border-gray-300 flex-1"></div>
                </div>

                <div className="border-l-4 border-red-500 pl-4">
                  <p className="text-sm text-gray-600">To</p>
                  <p className="font-bold text-lg">{routeInfo.endName}</p>
                </div>
              </div>

              {/* Safety Score */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Safety Score</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-gray-200 rounded-full h-4 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        routeInfo.safetyScore > 75 ? 'bg-green-500' :
                        routeInfo.safetyScore > 50 ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                      style={{ width: `${routeInfo.safetyScore}%` }}
                    ></div>
                  </div>
                  <span className="font-bold text-lg">{routeInfo.safetyScore}%</span>
                </div>
              </div>

              {/* Recommendation */}
              <div className={`mt-4 p-4 rounded-lg ${
                routeInfo.unsafeZonesFound > 0
                  ? 'bg-orange-50 border-l-4 border-orange-500'
                  : 'bg-green-50 border-l-4 border-green-500'
              }`}>
                <p className="font-bold mb-2">
                  {routeInfo.unsafeZonesFound > 0 ? '⚠️ Route Alert' : '✓ Route Safe'}
                </p>
                <p className="text-sm text-gray-700">{routeInfo.recommendedZones}</p>
              </div>

              {routeInfo.avoidZones.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-bold text-govt-blue mb-3">Zones to Avoid:</h4>
                  <div className="space-y-2">
                    {routeInfo.avoidZones.map(zone => (
                      <div key={zone.id} className="p-3 bg-red-50 rounded border-l-4 border-red-500">
                        <p className="font-semibold text-sm text-red-900">{zone.id}: {zone.category}</p>
                        <p className="text-xs text-gray-600">{zone.description.substring(0, 80)}...</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Stats Sidebar */}
            <div className="bg-white rounded-lg shadow p-6 h-fit">
              <h3 className="font-bold text-govt-blue text-lg mb-4">Safety Stats</h3>
              <div className="space-y-4">
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <p className="text-3xl font-bold text-orange-600">{routeInfo.unsafeZonesFound}</p>
                  <p className="text-sm text-gray-600">Unsafe Zones on Route</p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-3xl font-bold text-govt-blue">{unsafeZones.length}</p>
                  <p className="text-sm text-gray-600">Total Zones in City</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-3xl font-bold text-green-600">
                    {unsafeZones.length - routeInfo.unsafeZonesFound}
                  </p>
                  <p className="text-sm text-gray-600">Safe Zones Nearby</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Map */}
        {routeInfo && (
          <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
            <div style={{ height: '500px' }}>
              <MapContainer center={mumbaiCenter} zoom={12} scrollWheelZoom={false} style={{ height: '100%' }}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Start Marker */}
                <Marker position={[routeInfo.startCoords.lat, routeInfo.startCoords.lng]} icon={createRouteIcon('start')}>
                  <Popup>
                    <div className="text-sm font-bold">Start: {routeInfo.startName}</div>
                  </Popup>
                </Marker>

                {/* End Marker */}
                <Marker position={[routeInfo.endCoords.lat, routeInfo.endCoords.lng]} icon={createRouteIcon('end')}>
                  <Popup>
                    <div className="text-sm font-bold">End: {routeInfo.endName}</div>
                  </Popup>
                </Marker>

                {/* Unsafe Zones */}
                {routeInfo.avoidZones.map(zone => (
                  <Marker
                    key={zone.id}
                    position={[zone.latitude, zone.longitude]}
                    icon={createRouteIcon('unsafe')}
                  >
                    <Popup>
                      <div className="text-sm">
                        <p className="font-bold text-red-600">{zone.id}</p>
                        <p className="text-xs">{zone.category}</p>
                        <p className="text-xs text-gray-600 mt-1">{zone.description.substring(0, 50)}...</p>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </div>
        )}

        {/* Landmarks Reference */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-bold text-govt-blue text-lg mb-4">Available Landmarks</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.keys(LANDMARKS).map(landmark => (
              <button
                key={landmark}
                onClick={() => {
                  if (!startLocation) {
                    setStartLocation(landmark);
                  } else if (!endLocation) {
                    setEndLocation(landmark);
                  }
                }}
                className="p-3 text-sm border border-gray-300 rounded-lg hover:bg-blue-50 hover:border-govt-blue transition"
              >
                📍 {landmark}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
