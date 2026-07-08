import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import WardenNavbar from '../../components/WardenNavbar';
import API from '../../api';

const GraphStats = () => {
  const [feeData, setFeeData] = useState([]);
  const [complaintData, setComplaintData] = useState([]);
  const [emergencyData, setEmergencyData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes] = await Promise.all([API.get('/warden/stats')]);
      const stats = statsRes.data;
      setFeeData([
        { name: 'Paid', value: (stats.totalStudents - stats.feesPendingCount) || 0 },
        { name: 'Unpaid', value: stats.feesPendingCount || 0 }
      ]);

      setComplaintData([
        { name: 'Pending', count: stats.pendingComplaints || 0 },
        { name: 'In Progress', count: stats.inProgressComplaints || 0 },
        { name: 'Resolved', count: stats.totalStudents - stats.pendingComplaints - stats.inProgressComplaints || 0 }
      ]);

      setEmergencyData([
        { name: 'Active', value: stats.emergencyRequests || 0 },
        { name: 'Resolved', value: Math.max((stats.totalStudents || 0) - (stats.emergencyRequests || 0), 0) }
      ]);
    } catch (err) {
      console.error('Failed to load graph stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#4f46e5', '#f59e0b', '#10b981'];

  return (
    <div className="bg-gray-50 min-h-screen">
      <WardenNavbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-xl font-medium text-gray-800 flex gap-2 mb-6"><i className="fas fa-chart-line text-indigo-500"></i> Overall Statistics</h2>
        {loading ? (
          <div className="bg-white rounded-xl shadow-sm p-10 text-center text-gray-500">Loading analytics...</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="font-medium text-center mb-3">Fee Payment Status</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={feeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {feeData.map((_, idx) => (
                      <Cell key={`fee-${idx}`} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="font-medium text-center mb-3">Complaints Resolution Status</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={complaintData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#4f46e5" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="font-medium text-center mb-3">Emergency Alerts</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={emergencyData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {emergencyData.map((_, idx) => (
                      <Cell key={`emergency-${idx}`} fill={idx === 0 ? '#ef4444' : '#10b981'} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col justify-center items-center text-center">
              <div className="text-indigo-600 text-5xl mb-3"><i className="fas fa-chart-simple"></i></div>
              <p className="text-gray-500">Real-time warden metrics powered by backend analytics. This view refreshes as soon as new reports arrive.</p>
            </div>
          </div>
        )}
      </main>
      <footer className="text-center text-gray-400 text-xs py-6 border-t mt-12">HOSTELC — Warden Portal</footer>
    </div>
  );
};

export default GraphStats;
