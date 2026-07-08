import { useEffect, useState } from 'react';
import WardenNavbar from '../../components/WardenNavbar';
import API from '../../api';

const FeesCheck = () => {
  const [students, setStudents] = useState([]);
  const [fees, setFees] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeesData();
  }, []);

  const fetchFeesData = async () => {
    try {
      const [studentsRes, feesRes] = await Promise.all([
        API.get('/auth/students'),
        API.get('/fees')
      ]);

      setStudents(studentsRes.data);
      setFees(feesRes.data || []);
    } catch (err) {
      console.error('Error fetching fee data:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleFeeStatus = async (studentId, currentStatus) => {
    const newStatus = currentStatus === 'PAID' ? 'UNPAID' : 'PAID';
    try {
      await API.patch(`/fees/${studentId}/status`, { status: newStatus });
      fetchFeesData();
    } catch (err) {
      console.error('Failed to update fee status:', err);
    }
  };

  const mergedStudents = students.map((student) => {
    const feeRecord = fees.find((f) => f.student_id === student._id) || {};
    return {
      ...student,
      feePaid: feeRecord.status === 'PAID',
      amountDue: feeRecord.amount_due || 28000,
      status: feeRecord.status || 'UNPAID'
    };
  });

  const filteredStudents = filter === 'all' ? mergedStudents : mergedStudents.filter((s) => (filter === 'paid' ? s.feePaid : !s.feePaid));

  return (
    <div className="bg-gray-50 min-h-screen">
      <WardenNavbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
            <h2 className="text-xl font-medium text-gray-800 flex gap-2"><i className="fas fa-wallet text-indigo-500"></i> Student Fee Status</h2>
            <div className="flex gap-2">
              <button onClick={() => setFilter('all')} className={`px-3 py-1 rounded-full text-sm ${filter === 'all' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'}`}>All</button>
              <button onClick={() => setFilter('paid')} className={`px-3 py-1 rounded-full text-sm ${filter === 'paid' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'}`}>Paid</button>
              <button onClick={() => setFilter('unpaid')} className={`px-3 py-1 rounded-full text-sm ${filter === 'unpaid' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'}`}>Unpaid</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fee Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount Due</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-10 text-center text-gray-500">Loading fee data...</td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-10 text-center text-gray-400">No students found.</td>
                  </tr>
                ) : (
                  filteredStudents.map((s) => (
                    <tr key={s._id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{s.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{s.roomNumber || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{s.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{s.contact || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap"><span className={`px-2 py-1 text-xs rounded-full ${s.feePaid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{s.status}</span></td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{s.amountDue}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm"><button onClick={() => toggleFeeStatus(s._id, s.status)} className="text-indigo-600 hover:text-indigo-900">{s.feePaid ? 'Mark Unpaid' : 'Mark Paid'}</button></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <footer className="text-center text-gray-400 text-xs py-6 border-t mt-12">HOSTELC — Warden Portal</footer>
    </div>
  );
};

export default FeesCheck;
