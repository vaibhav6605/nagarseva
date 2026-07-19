import React, { useState } from 'react';
import { useComplaints } from '../context/ComplaintContext';

const CATEGORIES = [
  'Broken Infrastructure',
  'Illegal Dumping',
  'Unsafe Area',
  'Poor Lighting',
  'Encroachment',
];

const WARDS = ['Malad', 'Andheri', 'Dadar', 'Bandra', 'Worli'];

const DEPARTMENT_MAPPING = {
  'Broken Infrastructure': 'Municipal Engineering Dept',
  'Illegal Dumping': 'Sanitation Dept',
  'Unsafe Area': 'Police',
  'Poor Lighting': 'Electricity Dept + Police',
  'Encroachment': 'Town Planning Dept',
};

// Mock LLM classification
function mockLLMClassify(description) {
  const lowerDesc = description.toLowerCase();
  let urgency = 'Low';

  if (
    lowerDesc.includes('danger') ||
    lowerDesc.includes('unsafe') ||
    lowerDesc.includes('risk') ||
    lowerDesc.includes('accident') ||
    lowerDesc.includes('urgent') ||
    lowerDesc.includes('broken') ||
    lowerDesc.includes('hazard')
  ) {
    urgency = 'High';
  } else if (
    lowerDesc.includes('issue') ||
    lowerDesc.includes('problem') ||
    lowerDesc.includes('need') ||
    lowerDesc.includes('required')
  ) {
    urgency = 'Medium';
  }

  return urgency;
}

export default function ReportIssue() {
  const { addComplaint } = useComplaints();
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    ward: '',
    photo: null,
    photoPreview: null,
  });

  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [confirmationData, setConfirmationData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          photo: file,
          photoPreview: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUseLocation = () => {
    setLoading(true);
    setLocationError('');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });
          setLoading(false);
        },
        (error) => {
          setLocationError(`Error: ${error.message}. Using default ward selection.`);
          setLoading(false);
        }
      );
    } else {
      setLocationError('Geolocation not supported. Please select ward manually.');
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.category || !formData.description) {
      alert('Please fill in category and description');
      return;
    }

    if (!location && !formData.ward) {
      alert('Please either use your location or select a ward');
      return;
    }

    // Mock LLM classification
    const urgency = mockLLMClassify(formData.description);
    const assignedDept = DEPARTMENT_MAPPING[formData.category];

    // Generate complaint ID
    const complaintId = `NC${String(Math.floor(Math.random() * 10000)).padStart(3, '0')}`;

    // Determine ward from location or form
    let ward = formData.ward;
    if (location) {
      // Map coordinates to nearest ward (simplified)
      const lat = location.latitude;
      const wardMap = {
        'Malad': { lat: 19.1847, lng: 72.8364 },
        'Andheri': { lat: 19.1136, lng: 72.8697 },
        'Dadar': { lat: 19.0186, lng: 72.8478 },
        'Bandra': { lat: 19.0596, lng: 72.8295 },
        'Worli': { lat: 19.0164, lng: 72.8169 },
      };
      
      let closestWard = 'Malad';
      let minDist = Infinity;
      for (const [w, coords] of Object.entries(wardMap)) {
        const dist = Math.abs(coords.lat - lat);
        if (dist < minDist) {
          minDist = dist;
          closestWard = w;
        }
      }
      ward = closestWard;
    }

    const newComplaint = {
      id: complaintId,
      category: formData.category,
      status: 'Reported',
      department: assignedDept,
      ward,
      latitude: location?.latitude || 19.0760,
      longitude: location?.longitude || 72.8777,
      timestamp: new Date(),
      description: formData.description,
      photos: formData.photoPreview ? [formData.photoPreview] : [],
      urgency,
      escalated: false,
    };

    addComplaint(newComplaint);

    // Show confirmation
    setConfirmationData({
      id: complaintId,
      category: formData.category,
      urgency,
      department: assignedDept,
      ward,
      description: formData.description,
    });
    setSubmitted(true);
  };

  if (submitted && confirmationData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-govt-blue-light to-blue-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-5xl mb-4">✓</div>
            <h2 className="text-3xl font-bold text-govt-green mb-6">Complaint Registered Successfully!</h2>
            
            <div className="bg-blue-50 rounded-lg p-6 mb-6 text-left">
              <p className="text-lg mb-4">
                <strong>Complaint ID:</strong>{' '}
                <span className="text-govt-blue font-bold">{confirmationData.id}</span>
              </p>
              <p className="text-lg mb-4">
                <strong>Category:</strong> {confirmationData.category}
              </p>
              <p className="text-lg mb-4">
                <strong>AI Assessed Urgency:</strong>{' '}
                <span className={`font-bold ${
                  confirmationData.urgency === 'High' ? 'text-red-600' :
                  confirmationData.urgency === 'Medium' ? 'text-orange-600' :
                  'text-green-600'
                }`}>
                  {confirmationData.urgency}
                </span>
              </p>
              <p className="text-lg mb-4">
                <strong>Auto-Assigned Department:</strong> {confirmationData.department}
              </p>
              <p className="text-lg mb-4">
                <strong>Ward:</strong> {confirmationData.ward}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Description:</strong> {confirmationData.description.substring(0, 100)}...
              </p>
            </div>

            <p className="text-gray-700 mb-6">
              Your complaint has been registered and will be auto-escalated if not resolved within 30 minutes.
            </p>

            <button
              onClick={() => {
                setSubmitted(false);
                setFormData({
                  category: '',
                  description: '',
                  ward: '',
                  photo: null,
                  photoPreview: null,
                });
                setLocation(null);
              }}
              className="bg-govt-blue hover:bg-govt-blue-light text-white font-bold py-3 px-8 rounded-lg transition"
            >
              Report Another Issue
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-govt-blue-light to-blue-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-govt-blue mb-2">Report an Issue</h1>
          <p className="text-gray-600 mb-8">Help improve your city by reporting civic issues</p>

          <form onSubmit={handleSubmit}>
            {/* Category */}
            <div className="mb-6">
              <label className="block text-gray-700 font-bold mb-2">
                Issue Category <span className="text-red-500">*</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-govt-blue"
              >
                <option value="">Select a category</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div className="mb-6">
              <label className="block text-gray-700 font-bold mb-2">Location</label>
              <div className="flex gap-2 mb-4">
                <button
                  type="button"
                  onClick={handleUseLocation}
                  disabled={loading}
                  className="flex-1 bg-govt-green hover:bg-green-600 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg transition"
                >
                  {loading ? 'Getting Location...' : '📍 Use My Location'}
                </button>
              </div>
              {locationError && (
                <p className="text-red-500 text-sm mb-4">{locationError}</p>
              )}
              {location && (
                <p className="text-green-600 text-sm mb-4">
                  ✓ Location obtained ({location.latitude.toFixed(4)}, {location.longitude.toFixed(4)})
                </p>
              )}

              {!location && (
                <div>
                  <label className="block text-gray-700 font-bold mb-2">Or select your ward</label>
                  <select
                    name="ward"
                    value={formData.ward}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-govt-blue"
                  >
                    <option value="">Select a ward</option>
                    {WARDS.map(ward => (
                      <option key={ward} value={ward}>{ward}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="mb-6">
              <label className="block text-gray-700 font-bold mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe the issue in detail (used for AI urgency classification)"
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-govt-blue"
              />
            </div>

            {/* Photo Upload */}
            <div className="mb-6">
              <label className="block text-gray-700 font-bold mb-2">Upload Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
              {formData.photoPreview && (
                <div className="mt-4">
                  <img
                    src={formData.photoPreview}
                    alt="Preview"
                    className="max-h-64 rounded-lg"
                  />
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-govt-blue hover:bg-govt-blue-light text-white font-bold py-3 px-4 rounded-lg transition"
            >
              Submit Complaint
            </button>
          </form>
        </div>

        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h3 className="font-bold text-govt-blue mb-3">How AI Classification Works</h3>
          <ul className="text-sm text-gray-700 space-y-2">
            <li>✓ AI analyzes your description to assess urgency (Low/Medium/High)</li>
            <li>✓ Automatically routes to the appropriate government department</li>
            <li>✓ If not resolved, auto-escalates after 30 minutes</li>
            <li>✓ Your location helps identify the responsible ward</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
