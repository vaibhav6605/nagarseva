import React, { useState, useMemo } from 'react';
import { useComplaints } from '../context/ComplaintContext';

const STATUS_COLORS = {
  'Reported': 'bg-blue-100 text-blue-800',
  'In Progress': 'bg-yellow-100 text-yellow-800',
  'Escalated': 'bg-red-100 text-red-800',
  'Resolved': 'bg-green-100 text-green-800',
};

const URGENCY_COLORS = {
  'Low': 'text-green-600',
  'Medium': 'text-orange-600',
  'High': 'text-red-600',
};

function formatTime(timestamp) {
  const now = new Date();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export default function TrackComplaints() {
  const { complaints } = useComplaints();
  const [filterStatus, setFilterStatus] = useState('');
  const [filterWard, setFilterWard] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const wards = useMemo(() => {
    return [...new Set(complaints.map(c => c.ward))].sort();
  }, [complaints]);

  const filtered = useMemo(() => {
    return complaints.filter(complaint => {
      const matchStatus = !filterStatus || complaint.status === filterStatus;
      const matchWard = !filterWard || complaint.ward === filterWard;
      const matchSearch = !searchTerm ||
        complaint.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        complaint.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        complaint.category.toLowerCase().includes(searchTerm.toLowerCase());
      return matchStatus && matchWard && matchSearch;
    });
  }, [complaints, filterStatus, filterWard, searchTerm]);

  const stats = useMemo(() => {
    return {
      total: complaints.length,
      reported: complaints.filter(c => c.status === 'Reported').length,
      inProgress: complaints.filter(c => c.status === 'In Progress').length,
      escalated: complaints.filter(c => c.status === 'Escalated').length,
      resolved: complaints.filter(c => c.status === 'Resolved').length,
    };
  }, [complaints]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-govt-blue-light to-blue-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-govt-blue mb-2">Track Complaints</h1>
          <p className="text-gray-600">Monitor all reported civic issues and their progress</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-govt-blue">{stats.total}</div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
          <div className="bg-blue-100 rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-blue-700">{stats.reported}</div>
            <div className="text-sm text-blue-600">Reported</div>
          </div>
          <div className="bg-yellow-100 rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-yellow-700">{stats.inProgress}</div>
            <div className="text-sm text-yellow-600">In Progress</div>
          </div>
          <div className="bg-red-100 rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-red-700">{stats.escalated}</div>
            <div className="text-sm text-red-600">Escalated</div>
          </div>
          <div className="bg-green-100 rounded-lg shadow p-4 text-center">
            <div className="text-2xl font-bold text-green-700">{stats.resolved}</div>
            <div className="text-sm text-green-600">Resolved</div>
          </div>
        </div>

        {/* Escalation Notice */}
        {stats.escalated > 0 && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded">
            <p className="text-red-700 font-bold">
              ⚠️ {stats.escalated} complaint{stats.escalated > 1 ? 's' : ''} escalated due to no action within 30 minutes
            </p>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-gray-700 font-bold mb-2">Search</label>
              <input
                type="text"
                placeholder="Search by ID, category, or description"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-govt-blue"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-govt-blue"
              >
                <option value="">All Statuses</option>
                <option value="Reported">Reported</option>
                <option value="In Progress">In Progress</option>
                <option value="Escalated">Escalated</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2">Ward</label>
              <select
                value={filterWard}
                onChange={(e) => setFilterWard(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-govt-blue"
              >
                <option value="">All Wards</option>
                {wards.map(ward => (
                  <option key={ward} value={ward}>{ward}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Complaints List */}
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-500 text-lg">No complaints found matching your filters</p>
            </div>
          ) : (
            filtered.map(complaint => (
              <div key={complaint.id} className="bg-white rounded-lg shadow overflow-hidden">
                <div
                  className="p-6 cursor-pointer hover:bg-gray-50 transition"
                  onClick={() => setExpandedId(expandedId === complaint.id ? null : complaint.id)}
                >
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
                    {/* ID & Category */}
                    <div>
                      <p className="font-bold text-govt-blue text-lg">{complaint.id}</p>
                      <p className="text-sm text-gray-600">{complaint.category}</p>
                    </div>

                    {/* Status */}
                    <div>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${STATUS_COLORS[complaint.status]}`}>
                        {complaint.status}
                      </span>
                      {complaint.escalated && (
                        <p className="text-xs text-red-600 mt-1">⚠️ Escalated</p>
                      )}
                    </div>

                    {/* Ward & Department */}
                    <div>
                      <p className="text-sm"><strong>Ward:</strong> {complaint.ward}</p>
                      <p className="text-xs text-gray-600 mt-1">{complaint.department}</p>
                    </div>

                    {/* Urgency & Time */}
                    <div>
                      <p className={`font-bold ${URGENCY_COLORS[complaint.urgency]}`}>
                        {complaint.urgency} Priority
                      </p>
                      <p className="text-sm text-gray-600 mt-1">{formatTime(complaint.timestamp)}</p>
                    </div>

                    {/* Expand Indicator */}
                    <div className="text-right">
                      <button className="text-govt-blue hover:text-govt-blue-light transition">
                        {expandedId === complaint.id ? '▲ Less' : '▼ More'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded View */}
                {expandedId === complaint.id && (
                  <div className="border-t border-gray-200 p-6 bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-bold text-govt-blue mb-2">Description</h4>
                        <p className="text-gray-700">{complaint.description}</p>
                      </div>
                      <div>
                        <h4 className="font-bold text-govt-blue mb-2">Details</h4>
                        <p className="text-sm text-gray-700 mb-2">
                          <strong>Location:</strong> {complaint.latitude.toFixed(4)}, {complaint.longitude.toFixed(4)}
                        </p>
                        <p className="text-sm text-gray-700 mb-2">
                          <strong>Reported:</strong> {complaint.timestamp.toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-700">
                          <strong>Status:</strong> {complaint.status}
                        </p>
                      </div>
                    </div>

                    {complaint.photos && complaint.photos.length > 0 && (
                      <div className="mt-4">
                        <h4 className="font-bold text-govt-blue mb-2">Photos</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {complaint.photos.map((photo, idx) => (
                            <img
                              key={idx}
                              src={photo}
                              alt={`Photo ${idx + 1}`}
                              className="h-32 object-cover rounded"
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
