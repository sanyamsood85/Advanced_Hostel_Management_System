import { useCallback, useEffect, useState } from 'react';
import WardenNavbar from '../../components/WardenNavbar';
import API from '../../api';

const WardenNotice = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState('NORMAL');
  const [noticeType, setNoticeType] = useState('Notice');
  const [loading, setLoading] = useState(false);
  const [notices, setNotices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [notification, setNotification] = useState('');
  const [notificationType, setNotificationType] = useState('success');
  const [submittedAt, setSubmittedAt] = useState(null);

  const fetchNotices = useCallback(async () => {
    try {
      const { data } = await API.get('/notices');
      setNotices(data);
    } catch (err) {
      console.error('Error fetching notices:', err);
    }
  }, []);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  const addNotification = (msg, type = 'success') => {
    setNotification(msg);
    setNotificationType(type);
    setTimeout(() => setNotification(''), 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      addNotification('Title and content are required', 'error');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        content: content.trim(),
        type: noticeType,
        priority: priority
      };

      await API.post('/notices', payload);
      addNotification(`Notice "${title}" posted successfully to all students!`);
      setTitle('');
      setContent('');
      setPriority('NORMAL');
      setNoticeType('Notice');
      setShowForm(false);
      setSubmittedAt(new Date());
      
      // Refresh notices list
      fetchNotices();
    } catch (err) {
      console.error('Error posting notice:', err);
      const errMsg = err.response?.data?.msg || 'Failed to post notice';
      addNotification(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    if (priority === 'HIGH') return 'text-red-600 bg-red-50';
    if (priority === 'MEDIUM') return 'text-orange-600 bg-orange-50';
    return 'text-blue-600 bg-blue-50';
  };

  const getPriorityBadge = (priority) => {
    if (priority === 'HIGH') return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">High</span>;
    if (priority === 'MEDIUM') return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">Medium</span>;
    return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">Normal</span>;
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <WardenNavbar />
      {notification && (
        <div className={`fixed top-20 right-4 px-4 py-2 rounded-lg shadow-lg z-50 text-white ${notificationType === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
          <i className={`fas ${notificationType === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} mr-2`}></i>
          {notification}
        </div>
      )}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <i className="fas fa-paper-plane text-indigo-600"></i>
                  Post Notice
                </h2>
              </div>

              {!showForm ? (
                <button
                  onClick={() => setShowForm(true)}
                  className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition font-medium"
                >
                  <i className="fas fa-plus mr-2"></i> Create New Notice
                </button>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notice Title *</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Hostel Maintenance Schedule"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                      maxLength="100"
                    />
                    <p className="text-xs text-gray-500 mt-1">{title.length}/100 characters</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Enter notice details..."
                      rows="5"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                      maxLength="1000"
                    />
                    <p className="text-xs text-gray-500 mt-1">{content.length}/1000 characters</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                      value={noticeType}
                      onChange={(e) => setNoticeType(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    >
                      <option>Notice</option>
                      <option>Announcement</option>
                      <option>Important</option>
                      <option>Alert</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    >
                      <option value="NORMAL">Normal</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition font-medium"
                    >
                      {loading ? <i className="fas fa-spinner fa-spin mr-2"></i> : <i className="fas fa-send mr-2"></i>}
                      {loading ? 'Posting...' : 'Post'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setTitle('');
                        setContent('');
                        setPriority('NORMAL');
                        setNoticeType('Notice');
                      }}
                      className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Notices List Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <i className="fas fa-bell text-indigo-600"></i>
                  All Notices ({notices.length})
                </h2>
              </div>

              {notices.length === 0 ? (
                <div className="text-center py-12">
                  <i className="fas fa-inbox text-gray-300 text-4xl mb-3"></i>
                  <p className="text-gray-500">No notices posted yet. Create the first one!</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[600px] overflow-y-auto">
                  {notices.map((notice) => (
                    <div
                      key={notice._id}
                      className={`border-l-4 p-4 rounded-r-lg ${getPriorityColor(notice.priority)} border-l-indigo-600`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-800">{notice.title}</h3>
                            {getPriorityBadge(notice.priority)}
                          </div>
                          <p className="text-xs text-gray-600 mb-2">
                            <i className="fas fa-tag mr-1"></i> {notice.type}
                          </p>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">{notice.content}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            <i className="fas fa-clock mr-1"></i>
                            {new Date(notice.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <footer className="text-center text-gray-400 text-xs py-6 border-t mt-12">HOSTELC — Warden Portal</footer>
    </div>
  );
};

export default WardenNotice;
