import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Folder, ClipboardList, AlertCircle, CheckCircle, Menu, X, LogOut } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, colorClass }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
    <div>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <h3 className="text-2xl font-bold mt-1">{value}</h3>
    </div>
    <div className={`p-3 rounded-lg ${colorClass}`}>
      <Icon size={24} />
    </div>
  </div>
);

function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    total_projects: 0,
    pending_tasks: 0,
    overdue_tasks: 0
  });
  const [userName, setUserName] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Redirect to login if no token
      navigate('/');
      return;
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/');
        return;
      }

      try {
        // 1. Fetch Profile
        const profileRes = await axios.get('http://localhost:5000/api/user/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUserName(profileRes.data.full_name);

        // 2. Fetch Real Stats
        const statsRes = await axios.get('http://localhost:5000/api/dashboard/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(statsRes.data);

      } catch (error) {
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem('token');
          navigate('/');
        }
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen relative overflow-x-hidden">
      {/* --- BURGER MENU / SIDEBAR --- */}
      <div className={`fixed top-0 right-0 h-full w-64 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6">
          <div className="flex justify-end mb-8">
            <X size={28} className="text-gray-600 cursor-pointer" onClick={() => setSidebarOpen(false)} />
          </div>

          <nav className="flex flex-col gap-6">
            <Link
              to="/projects"
              className="flex items-center gap-3 text-gray-700 hover:text-blue-600 font-medium transition"
              onClick={() => setSidebarOpen(false)}
            >
              <Folder size={20} /> My Projects
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center gap-3 text-red-500 hover:text-red-700 font-medium transition mt-10"
            >
              <LogOut size={20} /> Logout
            </button>
          </nav>
        </div>
      </div>

      {/* --- OVERLAY (Optional: clicks outside to close) --- */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* --- TOGGLE BUTTON (Your existing code) --- */}
      <div className='absolute right-10 top-8 z-30'>
        {!sidebarOpen && (
          <Menu size={28} className="text-gray-600 cursor-pointer" onClick={() => setSidebarOpen(true)} />
        )}
      </div>
      <h1 className="text-2xl font-bold mb-8">Dashboard Overview</h1>

      <h3 className="text-lg font-semibold mb-4">Welcome back, {userName}!</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Projects"
          value={stats.total_projects}
          icon={Folder}
          colorClass="bg-blue-100 text-blue-600"
        />
        <StatCard
          title="Active Tasks"
          value={stats.pending_tasks}
          icon={ClipboardList}
          colorClass="bg-purple-100 text-purple-600"
        />
        <StatCard
          title="Overdue"
          value={stats.overdue_tasks}
          icon={AlertCircle}
          colorClass="bg-red-100 text-red-600"
        />
        <StatCard
          title="Completion"
          value="84%"
          icon={CheckCircle}
          colorClass="bg-green-100 text-green-600"
        />
      </div>
    </div>
  );
}

export default Dashboard;
