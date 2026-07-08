import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import API from '../api';

const NoticeBoard = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotices = useCallback(async () => {
    try {
      const { data } = await API.get('/notices');
      setNotices(data);
    } catch (err) {
      console.error('Error fetching notices:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  const getTypeColor = (type) => {
    switch (type) {
      case 'Alert': return 'border-red-400 bg-red-50';
      case 'Important': return 'border-amber-400 bg-amber-50';
      case 'Event': return 'border-green-400 bg-green-50';
      default: return 'border-indigo-400 bg-indigo-50';
    }
  };

  const getPriorityBadge = (priority) => {
    if (priority === 'HIGH') return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">🔴 High</span>;
    if (priority === 'MEDIUM') return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">🟠 Medium</span>;
    return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">🔵 Normal</span>;
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-medium text-gray-800 flex gap-2">
            <i className="fas fa-newspaper text-indigo-500"></i> Notice Board
          </h2>
          <div className="mt-5 space-y-4">
            {loading ? (
              <p className="text-center text-gray-500 py-10">Loading notices...</p>
            ) : notices.length > 0 ? (
              notices.map((n) => (
                <div key={n._id} className={`border-l-4 ${getTypeColor(n.type)} p-4 rounded-r-lg transition-all hover:shadow-sm`}>
                  <div className="flex justify-between items-start gap-2 flex-wrap">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-800">{n.title}</h3>
                        {getPriorityBadge(n.priority)}
                      </div>
                      <p className="text-gray-600 text-sm mt-2 whitespace-pre-wrap">{n.content}</p>
                      <div className="flex justify-between items-center mt-2 flex-wrap gap-2">
                        <span className="text-xs text-gray-500 font-medium">{n.type || 'Notice'}</span>
                        <span className="text-xs text-gray-400">{new Date(n.createdAt || n.created_at).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-400 py-10">No notices posted yet.</p>
            )}
          </div>
        </div>
      </main>
      <footer className="text-center text-gray-400 text-xs py-6 border-t mt-12">HOSTELC — Student Portal</footer>
    </div>
  );
};

export default NoticeBoard;
