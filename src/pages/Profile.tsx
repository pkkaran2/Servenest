import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { RootState } from '../redux/store';
import { User, Mail, Phone, MapPin, Package, Edit2, Save, X, Bell, Shield, Map as MapIcon, Loader2, ChevronDown, Star, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import { setCredentials } from '../redux/slices/authSlice';
import Breadcrumbs from '../components/Breadcrumbs';

const Profile = () => {
  const { user, token } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    notificationSettings: user?.notificationSettings || {
      orderUpdates: true,
      promotions: true,
      emailNotifications: true,
      smsNotifications: false
    }
  });
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setEditData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        notificationSettings: user.notificationSettings || {
          orderUpdates: true,
          promotions: true,
          emailNotifications: true,
          smsNotifications: false
        }
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get('/orders/user');
        setOrders(data);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleSave = async () => {
    setSaveLoading(true);
    try {
      const { data } = await api.put('/auth/profile', { id: user?.id, ...editData });
      dispatch(setCredentials({ token: token!, user: data.user }));
      setIsEditing(false);
      setShowConfirm(false);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update profile' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setSaveLoading(false);
    }
  };

  const fetchLocation = () => {
    setFetchingLocation(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          // Using a free reverse geocoding API (OpenStreetMap)
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await response.json();
          setEditData({ ...editData, address: data.display_name });
        } catch (error) {
          alert('Failed to fetch address from coordinates');
        } finally {
          setFetchingLocation(false);
        }
      }, (error) => {
        alert('Location access denied');
        setFetchingLocation(false);
      });
    } else {
      alert('Geolocation not supported');
      setFetchingLocation(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Breadcrumbs />
      <div className="grid lg:grid-cols-3 gap-12">
        {/* User Info & Settings */}
        <div className="lg:col-span-1 space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-gray-100 border border-gray-100 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full -mr-16 -mt-16 z-0"></div>
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-8">
                <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl flex items-center justify-center text-white shadow-lg shadow-orange-200">
                  <User size={48} />
                </div>
                <button 
                  onClick={() => isEditing ? setShowConfirm(true) : setIsEditing(true)}
                  disabled={saveLoading}
                  className={`p-3 rounded-2xl transition-all ${isEditing ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {saveLoading ? <Loader2 className="animate-spin" size={20} /> : (isEditing ? <Save size={20} /> : <Edit2 size={20} />)}
                </button>
              </div>

              {isEditing ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
                    <input 
                      type="text" 
                      className="w-full bg-gray-50 border-none rounded-xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                      value={editData.name}
                      onChange={e => setEditData({...editData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Email Address</label>
                    <input 
                      type="email" 
                      className="w-full bg-gray-50 border-none rounded-xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                      value={editData.email}
                      onChange={e => setEditData({...editData, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Phone Number</label>
                    <input 
                      type="text" 
                      className="w-full bg-gray-50 border-none rounded-xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                      value={editData.phone}
                      onChange={e => setEditData({...editData, phone: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Delivery Address</label>
                      <button 
                        onClick={fetchLocation}
                        disabled={fetchingLocation}
                        className="text-[10px] font-black text-orange-600 hover:underline flex items-center"
                      >
                        {fetchingLocation ? <Loader2 size={10} className="animate-spin mr-1" /> : <MapIcon size={10} className="mr-1" />}
                        Auto-fetch
                      </button>
                    </div>
                    <textarea 
                      className="w-full bg-gray-50 border-none rounded-xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-orange-500/20 min-h-[80px]"
                      value={editData.address}
                      onChange={e => setEditData({...editData, address: e.target.value})}
                    />
                  </div>
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="w-full py-3 text-sm font-bold text-gray-400 hover:text-red-600 transition-colors"
                  >
                    Cancel Changes
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-3xl font-black text-gray-900 leading-none mb-2">{user?.name}</h2>
                    <p className="text-sm font-bold text-orange-600 uppercase tracking-widest">{user?.role}</p>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-2xl group hover:bg-orange-50 transition-colors">
                      <Mail size={20} className="text-gray-400 group-hover:text-orange-600" />
                      <span className="text-sm font-bold text-gray-700">{user?.email}</span>
                    </div>
                    <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-2xl group hover:bg-orange-50 transition-colors">
                      <Phone size={20} className="text-gray-400 group-hover:text-orange-600" />
                      <span className="text-sm font-bold text-gray-700">{user?.phone || 'Add phone number'}</span>
                    </div>
                    <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-2xl group hover:bg-orange-50 transition-colors">
                      <MapPin size={20} className="text-gray-400 group-hover:text-orange-600 mt-0.5" />
                      <span className="text-sm font-bold text-gray-700 leading-relaxed">{user?.address || 'Add delivery address'}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Notification Settings */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-gray-100 border border-gray-100"
          >
            <div className="flex items-center space-x-3 mb-8">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                <Bell size={24} />
              </div>
              <h3 className="text-xl font-black text-gray-900">Notifications</h3>
            </div>

            <div className="space-y-6">
              {Object.entries(editData.notificationSettings).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <button 
                    onClick={() => {
                      const newSettings = { ...editData.notificationSettings, [key]: !value };
                      setEditData({ ...editData, notificationSettings: newSettings });
                      if (!isEditing) {
                        // Auto-save notification settings if not in edit mode
                        api.put('/auth/profile', { id: user?.id, notificationSettings: newSettings })
                          .then(({ data }) => dispatch(setCredentials({ token, user: data.user })));
                      }
                    }}
                    className={`w-12 h-6 rounded-full transition-all relative ${value ? 'bg-orange-600' : 'bg-gray-200'}`}
                  >
                    <motion.div 
                      animate={{ x: value ? 24 : 4 }}
                      className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                    />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Order History */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black text-gray-900">Order History</h2>
            <div className="bg-white px-4 py-2 rounded-xl border border-gray-100 text-xs font-bold text-gray-500">
              {orders.length} Total Orders
            </div>
          </div>
          
          {loading ? (
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-white rounded-[2rem] border border-gray-100 animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {orders.length === 0 ? (
                <div className="text-center py-24 bg-white rounded-[3rem] border border-gray-100 shadow-soft">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
                    <Package size={40} />
                  </div>
                  <p className="text-xl font-black text-gray-900 mb-2">No orders yet</p>
                  <p className="text-gray-400 mb-8">Ready to taste something amazing?</p>
                  <a href="/menu" className="inline-block bg-orange-600 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-orange-200">Browse Menu</a>
                </div>
              ) : (
                orders.map((order, i) => (
                  <motion.div 
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white rounded-[2.5rem] border border-gray-100 shadow-soft overflow-hidden group hover:border-orange-200 transition-all"
                  >
                    <div className="p-8 flex flex-col md:flex-row justify-between items-center gap-8">
                      <div className="flex items-center space-x-6">
                        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-orange-50 group-hover:text-orange-600 transition-colors">
                          <Package size={28} />
                        </div>
                        <div>
                          <p className="text-xl font-black text-gray-900">Order #{order.id}</p>
                          <p className="text-sm font-bold text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-center md:items-start">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Status</p>
                        <span className={`text-xs font-black uppercase px-4 py-1.5 rounded-full ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-600' : 
                          order.status === 'cancelled' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
                        }`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div className="text-center md:text-right">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Paid</p>
                        <p className="text-2xl font-black text-gray-900">₹{order.totalAmount}</p>
                      </div>

                      <div className="flex space-x-3">
                        {order.status === 'delivered' && (
                          <Link 
                            to={`/order-tracking/${order.id}`} 
                            className="px-6 py-4 bg-orange-50 text-orange-600 rounded-2xl font-black text-sm hover:bg-orange-600 hover:text-white transition-all flex items-center space-x-2"
                          >
                            <Star size={18} />
                            <span>Review</span>
                          </Link>
                        )}
                        <button 
                          onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}
                          className={`p-4 rounded-2xl transition-all ${expandedOrderId === order.id ? 'bg-orange-600 text-white' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}
                        >
                          <ChevronDown size={20} className={`transition-transform duration-300 ${expandedOrderId === order.id ? 'rotate-180' : ''}`} />
                        </button>
                        <Link to={`/order-tracking/${order.id}`} className="p-4 bg-gray-50 rounded-2xl text-gray-400 hover:bg-orange-600 hover:text-white transition-all">
                          <ArrowRight size={20} />
                        </Link>
                      </div>
                    </div>

                    <AnimatePresence>
                      {expandedOrderId === order.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-gray-50 bg-gray-50/30"
                        >
                          <div className="p-8 space-y-6">
                            <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest">Order Details</h4>
                            <div className="space-y-4">
                              {order.items?.map((item: any) => (
                                <div key={item.id} className="flex justify-between items-center">
                                  <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-gray-100">
                                      <img src={item.product?.image} alt={item.product?.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                      <p className="text-sm font-black text-gray-900">{item.product?.name}</p>
                                      <p className="text-xs font-bold text-gray-400">Qty: {item.quantity}</p>
                                    </div>
                                  </div>
                                  <p className="text-sm font-black text-gray-900">₹{item.price * item.quantity}</p>
                                </div>
                              ))}
                            </div>
                            
                            <div className="pt-6 border-t border-gray-100 space-y-2">
                              <div className="flex justify-between text-xs font-bold text-gray-400">
                                <span>Subtotal</span>
                                <span>₹{order.subtotal}</span>
                              </div>
                              <div className="flex justify-between text-xs font-bold text-gray-400">
                                <span>GST</span>
                                <span>₹{order.gstAmount}</span>
                              </div>
                              <div className="flex justify-between text-xs font-bold text-gray-400">
                                <span>Delivery Fee</span>
                                <span>₹{order.deliveryFee}</span>
                              </div>
                              <div className="flex justify-between text-sm font-black text-gray-900 pt-2">
                                <span>Total Amount</span>
                                <span>₹{order.totalAmount}</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[2.5rem] p-10 max-w-md w-full shadow-2xl border border-gray-100"
            >
              <div className="w-20 h-20 bg-orange-50 text-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-8">
                <Shield size={40} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 text-center mb-4">Confirm Changes</h3>
              <p className="text-gray-500 text-center font-medium mb-10 leading-relaxed">
                Are you sure you want to update your profile information? This will overwrite your existing data.
              </p>
              <div className="flex flex-col space-y-4">
                <button 
                  onClick={handleSave}
                  disabled={saveLoading}
                  className="w-full bg-orange-600 text-white py-5 rounded-2xl font-bold text-lg hover:bg-orange-700 transition shadow-lg shadow-orange-200 flex items-center justify-center"
                >
                  {saveLoading ? <Loader2 className="animate-spin mr-2" /> : null}
                  Yes, Save Changes
                </button>
                <button 
                  onClick={() => setShowConfirm(false)}
                  className="w-full py-5 text-gray-400 font-bold hover:text-gray-600 transition"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Message */}
      <AnimatePresence>
        {message && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-8 right-8 z-50 px-8 py-4 rounded-2xl shadow-2xl flex items-center space-x-3 ${
              message.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
            }`}
          >
            {message.type === 'success' ? <Save size={20} /> : <X size={20} />}
            <span className="font-bold">{message.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Profile;
