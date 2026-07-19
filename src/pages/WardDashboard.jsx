import React, { useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { useComplaints } from '../context/ComplaintContext';

export default function WardDashboard() {
  const { complaints } = useComplaints();

  // Calculate statistics
  const stats = useMemo(() => {
    const now = new Date();

    const totalComplaints = complaints.length;
    const resolvedComplaints = complaints.filter(c => c.status === 'Resolved').length;
    const escalatedComplaints = complaints.filter(c => c.escalated).length;
    const resolutionRate = totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(1) : 0;

    // Calculate average resolution time (mock - in minutes for unresolved, actual for resolved)
    const avgResolutionTime = complaints
      .filter(c => c.status === 'Resolved')
      .reduce((sum, c) => sum + 60, 0) / (resolvedComplaints || 1);

    // Complaints by category
    const byCategory = {};
    complaints.forEach(c => {
      byCategory[c.category] = (byCategory[c.category] || 0) + 1;
    });
    const categoryData = Object.entries(byCategory).map(([name, value]) => ({ name, value }));

    // Complaints by ward
    const byWard = {};
    complaints.forEach(c => {
      byWard[c.ward] = (byWard[c.ward] || 0) + 1;
    });
    const wardData = Object.entries(byWard).map(([name, value]) => ({ name, value }));

    // Status distribution
    const byStatus = {};
    complaints.forEach(c => {
      byStatus[c.status] = (byStatus[c.status] || 0) + 1;
    });
    const statusData = Object.entries(byStatus).map(([name, value]) => ({ name, value }));

    // Ward responsiveness leaderboard
    const wardResponsiveness = Object.entries(byWard).map(([ward, total]) => {
      const wardComplaints = complaints.filter(c => c.ward === ward);
      const resolved = wardComplaints.filter(c => c.status === 'Resolved').length;
      const inProgress = wardComplaints.filter(c => c.status === 'In Progress').length;
      const escalated = wardComplaints.filter(c => c.escalated).length;
      const responseRate = total > 0 ? (((resolved + inProgress) / total) * 100).toFixed(1) : 0;

      return {
        ward,
        total,
        resolved,
        inProgress,
        escalated,
        responseRate: parseFloat(responseRate),
      };
    }).sort((a, b) => b.responseRate - a.responseRate);

    // Department efficiency
    const byDepartment = {};
    complaints.forEach(c => {
      byDepartment[c.department] = (byDepartment[c.department] || 0) + 1;
    });
    const deptData = Object.entries(byDepartment).map(([name, total]) => {
      const deptComplaints = complaints.filter(c => c.department === name);
      const resolved = deptComplaints.filter(c => c.status === 'Resolved').length;
      return {
        name,
        total,
        resolved,
        efficiency: total > 0 ? ((resolved / total) * 100).toFixed(1) : 0,
      };
    });

    // Urgency distribution
    const byUrgency = {};
    complaints.forEach(c => {
      byUrgency[c.urgency] = (byUrgency[c.urgency] || 0) + 1;
    });
    const urgencyData = Object.entries(byUrgency).map(([name, value]) => ({ name, value }));

    return {
      totalComplaints,
      resolvedComplaints,
      escalatedComplaints,
      resolutionRate,
      avgResolutionTime: Math.round(avgResolutionTime),
      categoryData,
      wardData,
      statusData,
      wardResponsiveness,
      deptData,
      urgencyData,
    };
  }, [complaints]);

  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444'];
  const WARD_COLORS = ['#3b82f6', '#06b6d4', '#8b5cf6', '#ec4899', '#f97316'];

  return (
    <div className="min-h-screen bg-gradient-to-b from-govt-blue-light to-blue-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-govt-blue mb-2">Ward Dashboard</h1>
          <p className="text-gray-600">City-wide civic grievance analytics and performance metrics</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-govt-blue">
            <p className="text-gray-600 text-sm font-semibold uppercase">Total Complaints</p>
            <p className="text-3xl font-bold text-govt-blue mt-2">{stats.totalComplaints}</p>
            <p className="text-xs text-gray-500 mt-2">All time reports</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-govt-green">
            <p className="text-gray-600 text-sm font-semibold uppercase">Resolution Rate</p>
            <p className="text-3xl font-bold text-govt-green mt-2">{stats.resolutionRate}%</p>
            <p className="text-xs text-gray-500 mt-2">{stats.resolvedComplaints} resolved</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
            <p className="text-gray-600 text-sm font-semibold uppercase">Escalated</p>
            <p className="text-3xl font-bold text-red-600 mt-2">{stats.escalatedComplaints}</p>
            <p className="text-xs text-gray-500 mt-2">Over 30 minutes</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
            <p className="text-gray-600 text-sm font-semibold uppercase">Avg Time</p>
            <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.avgResolutionTime}m</p>
            <p className="text-xs text-gray-500 mt-2">Resolution time</p>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Status Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-bold text-govt-blue text-lg mb-4">Status Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {COLORS.map((color, index) => (
                    <Cell key={`cell-${index}`} fill={color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Urgency Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-bold text-govt-blue text-lg mb-4">Urgency Levels</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.urgencyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#2563eb" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Complaints by Category */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-bold text-govt-blue text-lg mb-4">Complaints by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={stats.categoryData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 200, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={190} />
                <Tooltip />
                <Bar dataKey="value" fill="#10b981" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Complaints by Ward */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-bold text-govt-blue text-lg mb-4">Complaints by Ward</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.wardData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#f59e0b" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ward Responsiveness Leaderboard */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h3 className="font-bold text-govt-blue text-lg mb-6">Ward Responsiveness Leaderboard</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-govt-blue">Rank</th>
                  <th className="text-left py-3 px-4 font-semibold text-govt-blue">Ward</th>
                  <th className="text-center py-3 px-4 font-semibold text-govt-blue">Total</th>
                  <th className="text-center py-3 px-4 font-semibold text-govt-blue">Resolved</th>
                  <th className="text-center py-3 px-4 font-semibold text-govt-blue">In Progress</th>
                  <th className="text-center py-3 px-4 font-semibold text-govt-blue">Escalated</th>
                  <th className="text-center py-3 px-4 font-semibold text-govt-blue">Response Rate</th>
                </tr>
              </thead>
              <tbody>
                {stats.wardResponsiveness.map((ward, index) => (
                  <tr key={ward.ward} className="border-b border-gray-100 hover:bg-blue-50">
                    <td className="py-4 px-4">
                      <span className="inline-block w-8 h-8 rounded-full bg-govt-blue text-white text-center font-bold text-sm">
                        {index + 1}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-semibold text-gray-800">{ward.ward}</td>
                    <td className="py-4 px-4 text-center text-gray-700">{ward.total}</td>
                    <td className="py-4 px-4 text-center">
                      <span className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                        {ward.resolved}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="inline-block px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-semibold">
                        {ward.inProgress}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="inline-block px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-semibold">
                        {ward.escalated}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="h-full bg-govt-green transition-all"
                          style={{ width: `${ward.responseRate}%` }}
                        ></div>
                      </div>
                      <p className="text-sm font-bold text-govt-green mt-1">{ward.responseRate}%</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Department Efficiency */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-bold text-govt-blue text-lg mb-6">Department Efficiency Report</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stats.deptData.map((dept) => (
              <div key={dept.name} className="p-4 border border-gray-200 rounded-lg">
                <p className="font-semibold text-gray-800 mb-3">{dept.name}</p>
                <div className="space-y-2 mb-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Cases:</span>
                    <span className="font-bold">{dept.total}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Resolved:</span>
                    <span className="font-bold text-govt-green">{dept.resolved}</span>
                  </div>
                </div>
                <div className="pt-3 border-t">
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden mb-2">
                    <div
                      className="h-full bg-govt-green transition-all"
                      style={{ width: `${dept.efficiency}%` }}
                    ></div>
                  </div>
                  <p className="text-sm font-bold text-govt-green">Efficiency: {dept.efficiency}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
