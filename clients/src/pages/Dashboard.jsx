import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Folder, ClipboardList, AlertCircle, CheckCircle } from 'lucide-react';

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

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Redirect to login if no token
      navigate('/');
      return;
    }
  }, []);

  useEffect(() => {
    // Fetch your stats from the backend here
    // const res = await axios.get('/api/dashboard/stats', { headers: { Authorization: `Bearer ${token}` } });
    // setStats(res.data);
    const fetchData = async () => {
      const res = await axios.get('http://localhost:5000/api/user/profile', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setUserName(res.data.full_name);
    };
    fetchData();
  }, []);

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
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
