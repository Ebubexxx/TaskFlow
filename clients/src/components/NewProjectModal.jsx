import React, { useState } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';

export default function NewProjectModal({ isOpen, onClose, onProjectCreated }) {
  const [formData, setFormData] = useState({ name: '', description: '' });

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/projects', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onProjectCreated();
      setFormData({ name: '', description: '' });
      onClose();
    } catch (err) { alert("Error creating project"); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">New Project</h2>
          <button onClick={onClose}><X size={20}/></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input 
            className="w-full p-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Project Name"
            required
            onChange={e => setFormData({...formData, name: e.target.value})}
          />
          <textarea 
            className="w-full p-2 border rounded-lg h-24 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Description"
            onChange={e => setFormData({...formData, description: e.target.value})}
          />
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition">
            Create Project
          </button>
        </form>
      </div>
    </div>
  );
}