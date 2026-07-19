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

function getHourCategory(hour) {
  if (hour >= 6 && hour < 18) return 'day';
  if (hour >= 18 && hour < 21) return 'evening';
  return 'night';
}

function getColorForHourCategory(category) {
  switch (category) {
    case 'night':
      return '#dc2626'; // red
    case 'evening':
      return '#f97316'; // orange
    case 'day':
      return '#eab308'; // yellow
    default:
      return '#6b7280'; // gray
  }
}

function createCustomIcon(category) {
  return L.divIcon({
    html: `<div style="background-color: ${getColorForHourCategory(category)}; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">📍</div>`,
    iconSize: [36, 36],
    className: 'custom-icon',
  });
}

export default function SafetyHeatmap() {
  const { complaints } = useComplaints();
  const [selectedHour, setSelectedHour] = useState(18); // Default to 6 PM (evening)
  const [filterCategory, setFilterCategory] = useState('all'); // all, day, evening, night

  // Filter unsafe area complaints
  const unsafeComplaints = useMemo(() => {
    return complaints.filter(c => c.category === 'Unsafe Area' || c.category === 'Poor Lighting');
  }, [complaints]);

  // Get hour category for selected hour
  const selectedCategory = getHourCategory(selectedHour);

  // Filter complaints based on selected category and hour
  const filteredComplaints = useMemo(() => {
    if (filterCategory === 'all') {
      return unsafeComplaints;
    }
    // When a specific time period is selected, match the hour slider to that period
    // and only show complaints during that period
    return unsafeComplaints.filter(c => {
      return getHourCategory(selectedHour) === filterCategory;
    });
  }, [unsafeComplaints, selectedHour, filterCategory]);


  // Mumbai center coordinates
  const mumbaiCenter = [19.0760, 72.8777];

  return (
    <div className="min-h-screen bg-gradient-to-b from-govt-blue-light to-blue-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-govt-blue mb-2">Safety Heatmap</h1>
          <p className="text-gray-600">Real-time safety hotspots based on reported unsafe areas and poor lighting</p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-gray-700 font-bold mb-4">
                Time of Day: <span className="text-govt-blue">{selectedHour}:00</span>
              </label>
              <input
                type="range"
                min="0"
                max="23"
                value={selectedHour}
                onChange={(e) => setSelectedHour(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-600 mt-2">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>23:59</span>
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-2">Category Filter</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilterCategory('all')}
                  className={`px-4 py-2 rounded-lg font-semibold transition ${
                    filterCategory === 'all'
                      ? 'bg-govt-blue text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  All Times
                </button>
                <button
                  onClick={() => setFilterCategory('day')}
                  className={`px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${
                    filterCategory === 'day'
                      ? 'bg-yellow-400 text-white'
                      : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                  }`}
                >
                  ☀️ Day (6-18)
                </button>
                <button
                  onClick={() => setFilterCategory('evening')}
                  className={`px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${
                    filterCategory === 'evening'
                      ? 'bg-orange-500 text-white'
                      : 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                  }`}
                >
                  🌅 Evening (18-21)
                </button>
                <button
                  onClick={() => setFilterCategory('night')}
                  className={`px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${
                    filterCategory === 'night'
                      ? 'bg-red-600 text-white'
                      : 'bg-red-100 text-red-800 hover:bg-red-200'
                  }`}
                >
                  🌙 Night (21-6)
                </button>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="border-t pt-4">
            <p className="font-bold text-gray-700 mb-3">Safety Legend:</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-yellow-400"></div>
                <span className="text-sm">Day (Relatively Safe)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-orange-500"></div>
                <span className="text-sm">Evening (Caution Advised)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-red-600"></div>
                <span className="text-sm">Night (High Risk)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div style={{ height: '600px' }}>
            <MapContainer center={mumbaiCenter} zoom={12} scrollWheelZoom={false} style={{ height: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filteredComplaints.map(complaint => (
                <Marker
                  key={complaint.id}
                  position={[complaint.latitude, complaint.longitude]}
                  icon={createCustomIcon(selectedCategory)}
                >
                  <Popup>
                    <div className="text-sm">
                      <p className="font-bold">{complaint.id}</p>
                      <p className="text-xs text-gray-600">{complaint.category}</p>
                      <p className="text-xs mt-1">{complaint.description.substring(0, 60)}...</p>
                      <p className={`text-xs font-bold mt-1 ${
                        complaint.urgency === 'High' ? 'text-red-600' :
                        complaint.urgency === 'Medium' ? 'text-orange-600' :
                        'text-green-600'
                      }`}>
                        {complaint.urgency} Priority
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-bold text-govt-blue text-lg mb-4">Safety Statistics</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="border-l-4 border-yellow-400 pl-4">
              <p className="text-2xl font-bold text-yellow-600">
                {unsafeComplaints.length}
              </p>
              <p className="text-sm text-gray-600">Total Safety Issues</p>
            </div>
            <div className="border-l-4 border-orange-500 pl-4">
              <p className="text-2xl font-bold text-orange-600">
                {filteredComplaints.length}
              </p>
              <p className="text-sm text-gray-600">Shown at Current Time</p>
            </div>
            <div className="border-l-4 border-govt-blue pl-4">
              <p className="text-2xl font-bold text-govt-blue">
                {selectedHour}:00
              </p>
              <p className="text-sm text-gray-600">Selected Hour</p>
            </div>
            <div className="border-l-4 border-red-600 pl-4">
              <p className="text-2xl font-bold text-red-600">
                {filterCategory === 'all' ? 'All Times' : filterCategory.charAt(0).toUpperCase() + filterCategory.slice(1)}
              </p>
              <p className="text-sm text-gray-600">Active Filter</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
