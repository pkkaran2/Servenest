import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Truck, User, MapPin, Phone, CheckCircle, Clock, Package, Search, Plus, Edit2, Ban, History, X, Navigation, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../../services/api';
import AdminDeliveryMap from '../../components/AdminDeliveryMap';

const AdminDelivery = () => {
  const [deliveryPartners, setDeliveryPartners] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<any>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: ''
  });
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [partnersRes, ordersRes, analyticsRes] = await Promise.all([
        api.get('/admin/delivery-partners'),
        api.get('/orders/admin'),
        api.get('/admin/delivery-analytics')
      ]);
      setDeliveryPartners(partnersRes.data);
      setOrders(ordersRes.data);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error('Error fetching delivery data:', error);
    } finally {
      setLoading(false);
    }
  };

  const activeDeliveries = orders.filter(o => 
    o.deliveryPartnerId && 
    o.status !== 'delivered' && 
    o.status !== 'cancelled'
  );

  const unassignedOrders = orders.filter(o => 
    !o.deliveryPartnerId && 
    (o.status === 'accepted' || o.status === 'preparing')
  );

  const filteredPartners = deliveryPartners.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const { data } = await api.post('/admin/delivery-partners', formData);
      setDeliveryPartners([...deliveryPartners, data.partner]);
      setIsAddModalOpen(false);
      setFormData({ name: '', email: '', phone: '', password: '' });
      alert('Delivery partner added successfully');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to add partner');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartner) return;
    setFormLoading(true);
    try {
      const { data } = await api.put(`/admin/users/${selectedPartner.id}`, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone
      });
      setDeliveryPartners(deliveryPartners.map(p => p.id === selectedPartner.id ? data.user : p));
      setIsEditModalOpen(false);
      alert('Delivery partner updated successfully');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update partner');
    } finally {
      setFormLoading(false);
    }
  };

  const handleToggleBlock = async (partner: any) => {
    if (!window.confirm(`Are you sure you want to ${partner.isBlocked ? 'unblock' : 'block'} ${partner.name}?`)) return;
    try {
      const { data } = await api.put(`/admin/users/${partner.id}`, {
        isBlocked: !partner.isBlocked
      });
      setDeliveryPartners(deliveryPartners.map(p => p.id === partner.id ? data.user : p));
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update partner status');
    }
  };

  const openEditModal = (partner: any) => {
    setSelectedPartner(partner);
    setFormData({
      name: partner.name,
      email: partner.email,
      phone: partner.phone || '',
      password: ''
    });
    setIsEditModalOpen(true);
  };

  const openHistoryModal = (partner: any) => {
    setSelectedPartner(partner);
    setIsHistoryModalOpen(true);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map(i => <div key={i} className="h-48 bg-white rounded-[2.5rem] border border-gray-100 animate-pulse"></div>)}
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2 leading-none">Delivery Management</h1>
          <p className="text-gray-500 font-medium">Monitor delivery partners and active shipments.</p>
        </div>
        
        <div className="flex flex-wrap gap-4 w-full md:w-auto justify-end">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search partners..." 
              className="pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/10 w-full lg:w-64 shadow-soft"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => {
              setFormData({ name: '', email: '', phone: '', password: '' });
              setIsAddModalOpen(true);
            }}
            className="flex items-center space-x-2 px-6 py-4 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-lg shadow-orange-100"
          >
            <Plus size={18} />
            <span>Add Partner</span>
          </button>
        </div>
      </div>

      {/* Map Section */}
      <section>
        <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center">
          <Navigation className="mr-3 text-orange-600" size={28} />
          Live Delivery Overview
        </h2>
        <AdminDeliveryMap activeOrders={activeDeliveries} />
      </section>

      {/* Analytics Section */}
      <section className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-soft">
        <h2 className="text-2xl font-black text-gray-900 mb-8 flex items-center">
          <BarChart2 className="mr-3 text-orange-600" size={28} />
          Delivery Partner Analytics
        </h2>
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="partnerName" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="totalDeliveries" fill="#f97316" name="Deliveries" />
              <Bar dataKey="averageDeliveryTime" fill="#3b82f6" name="Avg Time (min)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Delivery Partners List */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-black text-gray-900 flex items-center">
            <User className="mr-3 text-orange-600" size={28} />
            Delivery Partners
            <span className="ml-3 bg-orange-100 text-orange-600 text-sm py-1 px-3 rounded-full">
              {filteredPartners.length}
            </span>
          </h2>

          <div className="grid sm:grid-cols-2 gap-6">
            {filteredPartners.map((partner, i) => {
              const partnerActiveOrders = activeDeliveries.filter(o => o.deliveryPartnerId === partner.id);
              const partnerCompletedOrders = orders.filter(o => o.deliveryPartnerId === partner.id && o.status === 'delivered');

              return (
                <motion.div
                  key={partner.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-soft relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-orange-50 rounded-bl-full -z-10"></div>
                  
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                        <User size={24} />
                      </div>
                      <div>
                        <h3 className="text-lg font-black text-gray-900">{partner.name}</h3>
                        <p className="text-xs font-bold text-gray-400">{partner.email}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      partnerActiveOrders.length > 0 ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                    }`}>
                      {partnerActiveOrders.length > 0 ? 'On Delivery' : 'Available'}
                    </span>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center text-sm font-medium text-gray-600">
                      <Phone size={16} className="mr-3 text-gray-400" />
                      {partner.phone || 'No phone provided'}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50 mb-4">
                    <div className="text-center p-3 bg-gray-50 rounded-xl">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Active</p>
                      <p className="text-xl font-black text-gray-900">{partnerActiveOrders.length}</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-xl">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Completed</p>
                      <p className="text-xl font-black text-gray-900">{partnerCompletedOrders.length}</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                    <button 
                      onClick={() => openHistoryModal(partner)}
                      className="flex items-center text-xs font-bold text-gray-500 hover:text-orange-600 transition-colors"
                    >
                      <History size={14} className="mr-1" />
                      History
                    </button>
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => openEditModal(partner)}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit Partner"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleToggleBlock(partner)}
                        className={`p-2 rounded-lg transition-colors ${
                          partner.isBlocked 
                            ? 'text-red-600 bg-red-50 hover:bg-red-100' 
                            : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                        }`}
                        title={partner.isBlocked ? "Unblock Partner" : "Block Partner"}
                      >
                        <Ban size={16} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Active Deliveries Overview */}
        <div className="space-y-6">
          <h2 className="text-2xl font-black text-gray-900 flex items-center">
            <Truck className="mr-3 text-blue-600" size={28} />
            Live Status
          </h2>

          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-soft space-y-6">
            <div className="flex justify-between items-center p-4 bg-orange-50 rounded-2xl">
              <div className="flex items-center space-x-3">
                <Package size={24} className="text-orange-600" />
                <span className="font-bold text-orange-900">Unassigned Orders</span>
              </div>
              <span className="text-xl font-black text-orange-600">{unassignedOrders.length}</span>
            </div>

            <div className="flex justify-between items-center p-4 bg-blue-50 rounded-2xl">
              <div className="flex items-center space-x-3">
                <Truck size={24} className="text-blue-600" />
                <span className="font-bold text-blue-900">Active Deliveries</span>
              </div>
              <span className="text-xl font-black text-blue-600">{activeDeliveries.length}</span>
            </div>
          </div>

          <h3 className="text-lg font-black text-gray-900 mt-8 mb-4">Recent Active Deliveries</h3>
          <div className="space-y-4">
            {activeDeliveries.slice(0, 5).map(order => {
              const partner = deliveryPartners.find(p => p.id === order.deliveryPartnerId);
              return (
                <div key={order.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="text-xs font-bold text-gray-400">Order #{order.id}</span>
                      <p className="text-sm font-black text-gray-900 mt-0.5">{order.customer?.name}</p>
                    </div>
                    <span className="bg-blue-100 text-blue-600 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full">
                      {order.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center text-xs font-medium text-gray-500 mb-3">
                    <MapPin size={12} className="mr-1.5 shrink-0" />
                    <span className="truncate">{order.address}</span>
                  </div>
                  <div className="flex items-center pt-3 border-t border-gray-50 text-xs font-bold text-gray-600">
                    <User size={12} className="mr-1.5 text-gray-400" />
                    Partner: <span className="text-gray-900 ml-1">{partner?.name || 'Unknown'}</span>
                  </div>
                </div>
              );
            })}
            {activeDeliveries.length === 0 && (
              <div className="text-center py-8 text-gray-400 font-medium text-sm">
                No active deliveries right now.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Partner Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[2rem] p-8 w-full max-w-md shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black text-gray-900">Add Partner</h3>
                <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleAddPartner} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-medium"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Email</label>
                  <input
                    type="email"
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-medium"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Phone</label>
                  <input
                    type="tel"
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-medium"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Password</label>
                  <input
                    type="password"
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-medium"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full bg-orange-600 text-white py-4 rounded-xl font-bold hover:bg-orange-700 transition-colors mt-6 disabled:opacity-50"
                >
                  {formLoading ? 'Adding...' : 'Add Delivery Partner'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Partner Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[2rem] p-8 w-full max-w-md shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black text-gray-900">Edit Partner</h3>
                <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleEditPartner} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Name</label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-medium"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Email</label>
                  <input
                    type="email"
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-medium"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Phone</label>
                  <input
                    type="tel"
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 font-medium"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full bg-orange-600 text-white py-4 rounded-xl font-bold hover:bg-orange-700 transition-colors mt-6 disabled:opacity-50"
                >
                  {formLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* History Modal */}
      <AnimatePresence>
        {isHistoryModalOpen && selectedPartner && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[2rem] p-8 w-full max-w-2xl shadow-2xl max-h-[90vh] flex flex-col"
            >
              <div className="flex justify-between items-center mb-6 shrink-0">
                <div>
                  <h3 className="text-2xl font-black text-gray-900">Delivery History</h3>
                  <p className="text-sm font-bold text-gray-400 mt-1">{selectedPartner.name}</p>
                </div>
                <button onClick={() => setIsHistoryModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={24} />
                </button>
              </div>
              <div className="overflow-y-auto pr-2 space-y-4 flex-1">
                {orders.filter(o => o.deliveryPartnerId === selectedPartner.id).length === 0 ? (
                  <div className="text-center py-12 text-gray-400 font-medium">
                    No delivery history found for this partner.
                  </div>
                ) : (
                  orders.filter(o => o.deliveryPartnerId === selectedPartner.id).map(order => (
                    <div key={order.id} className="bg-gray-50 p-5 rounded-2xl border border-gray-100">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <span className="text-xs font-bold text-gray-400">Order #{order.id}</span>
                          <p className="text-sm font-black text-gray-900 mt-0.5">{order.customer?.name}</p>
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-600' : 
                          order.status === 'cancelled' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                        }`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center text-xs font-medium text-gray-500 mb-3">
                        <MapPin size={12} className="mr-1.5 shrink-0" />
                        <span className="truncate">{order.address}</span>
                      </div>
                      <div className="flex items-center text-xs font-bold text-gray-400">
                        <Clock size={12} className="mr-1.5" />
                        {new Date(order.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDelivery;