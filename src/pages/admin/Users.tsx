import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users as UsersIcon, Mail, Phone, MapPin, Shield, Ban, CheckCircle, Edit2, Search, Filter, Loader2, X, Save, Download, Upload, FileSpreadsheet } from 'lucide-react';
import api from '../../services/api';
import * as XLSX from 'xlsx';

const Users = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState<any>(null);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (userId: number, updateData: any) => {
    setUpdateLoading(true);
    try {
      await api.put(`/admin/users/${userId}`, updateData);
      setUsers(users.map(u => u.id === userId ? { ...u, ...updateData } : u));
      setEditingUser(null);
      alert('User updated successfully!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update user');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get('/admin/users/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'users.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Export failed');
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportLoading(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        await api.post('/admin/users/import', { users: data });
        alert('Users imported successfully');
        fetchUsers();
      } catch (error) {
        alert('Import failed. Please check file format.');
      } finally {
        setImportLoading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2 leading-none">User Management</h1>
          <p className="text-gray-500 font-medium">Manage and monitor all ServeNest users in Bhubaneswar.</p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <div className="flex gap-2">
            <button 
              onClick={handleExport}
              className="flex items-center space-x-2 px-4 py-4 bg-white border border-gray-100 rounded-2xl text-gray-600 hover:text-orange-600 transition-colors shadow-soft font-bold text-sm"
            >
              <Download size={18} />
              <span>Export</span>
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={importLoading}
              className="flex items-center space-x-2 px-4 py-4 bg-white border border-gray-100 rounded-2xl text-gray-600 hover:text-orange-600 transition-colors shadow-soft font-bold text-sm"
            >
              {importLoading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
              <span>Import</span>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".xlsx,.xls" 
              onChange={handleImport}
            />
          </div>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search by name, email, phone..." 
              className="pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/10 w-full lg:w-96 shadow-soft"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-64 bg-white rounded-[2.5rem] border border-gray-100 animate-pulse"></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredUsers.map((user, i) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-soft relative overflow-hidden group transition-all ${user.isBlocked ? 'opacity-60' : ''}`}
            >
              <div className={`absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 transition-colors ${user.isBlocked ? 'bg-red-50' : 'bg-gray-50 group-hover:bg-orange-50'}`}></div>
              
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg ${user.isBlocked ? 'bg-red-500 shadow-red-200' : 'bg-gradient-to-br from-orange-500 to-red-600 shadow-orange-200'}`}>
                    {user.name.charAt(0)}
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => setEditingUser(user)}
                      className="p-2.5 bg-gray-50 text-gray-400 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-all"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => handleUpdateUser(user.id, { isBlocked: !user.isBlocked })}
                      className={`p-2.5 rounded-xl transition-all ${user.isBlocked ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
                    >
                      {user.isBlocked ? <CheckCircle size={18} /> : <Ban size={18} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-black text-gray-900 leading-none mb-1">{user.name}</h3>
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${user.role === 'admin' ? 'bg-purple-100 text-purple-600' : user.role === 'delivery' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
                        {user.role}
                      </span>
                      {user.isBlocked && <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md bg-red-100 text-red-600">Blocked</span>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center space-x-3 text-gray-400 group-hover:text-gray-600 transition-colors">
                      <Mail size={16} />
                      <span className="text-sm font-bold">{user.email}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-400 group-hover:text-gray-600 transition-colors">
                      <Phone size={16} />
                      <span className="text-sm font-bold">{user.phone}</span>
                    </div>
                    <div className="flex items-start space-x-3 text-gray-400 group-hover:text-gray-600 transition-colors">
                      <MapPin size={16} className="mt-0.5" />
                      <span className="text-sm font-bold leading-relaxed line-clamp-2">{user.address || 'No address provided'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Edit User Modal */}
      <AnimatePresence>
        {editingUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-lg rounded-[3rem] p-10 shadow-2xl relative"
            >
              <button onClick={() => setEditingUser(null)} className="absolute top-8 right-8 p-2 text-gray-400 hover:bg-gray-50 rounded-xl transition-colors">
                <X size={24} />
              </button>

              <h2 className="text-3xl font-black text-gray-900 mb-8">Edit User Profile</h2>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
                  <input 
                    type="text" 
                    className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                    value={editingUser.name}
                    onChange={e => setEditingUser({...editingUser, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Email Address</label>
                  <input 
                    type="email" 
                    className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                    value={editingUser.email}
                    onChange={e => setEditingUser({...editingUser, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Phone Number</label>
                  <input 
                    type="text" 
                    className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                    value={editingUser.phone}
                    onChange={e => setEditingUser({...editingUser, phone: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Role</label>
                  <select 
                    className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                    value={editingUser.role}
                    onChange={e => setEditingUser({...editingUser, role: e.target.value})}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                    <option value="delivery">Delivery Partner</option>
                  </select>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    onClick={() => handleUpdateUser(editingUser.id, editingUser)}
                    disabled={updateLoading}
                    className="flex-1 bg-gray-900 text-white py-4 rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-lg flex items-center justify-center space-x-2"
                  >
                    {updateLoading ? <Loader2 className="animate-spin" size={20} /> : (
                      <>
                        <Save size={20} />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                  <button 
                    onClick={() => setEditingUser(null)}
                    className="flex-1 bg-gray-100 text-gray-600 py-4 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Users;
