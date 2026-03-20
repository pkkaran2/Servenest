import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Power, Clock, Shield, Save, Loader2, AlertTriangle, DollarSign, MapPin, Percent, Truck } from 'lucide-react';
import api from '../../services/api';

const AdminSettings = () => {
  const [settings, setSettings] = useState<any>({
    orders_enabled: true,
    order_start_time: '09:00',
    order_end_time: '22:00',
    maintenance_mode: false,
    gst_percentage: 5,
    other_fees: 10,
    delivery_price_per_km: 15,
    shop_latitude: 20.2961,
    shop_longitude: 85.8245,
    admin_notification_mobile: '9876543210'
  });
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data } = await api.get('/admin/settings');
      setSettings(data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaveLoading(true);
    try {
      await api.post('/admin/settings', { settings });
      alert('Settings updated successfully!');
    } catch (error) {
      alert('Failed to update settings');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) return <div className="animate-pulse space-y-8">
    <div className="h-64 bg-white rounded-[3rem] border border-gray-100"></div>
    <div className="h-64 bg-white rounded-[3rem] border border-gray-100"></div>
  </div>;

  return (
    <div className="space-y-12 max-w-4xl">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2 leading-none">Global Settings</h1>
          <p className="text-gray-500 font-medium">Control the core behavior of the ServeNest platform.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saveLoading}
          className="bg-gray-900 text-white px-8 py-4 rounded-2xl font-bold shadow-lg hover:bg-orange-600 transition-all flex items-center space-x-2"
        >
          {saveLoading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
          <span>Save All Settings</span>
        </button>
      </div>

      <div className="grid gap-8">
        {/* Order Kill Switch */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-soft"
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <div className={`p-4 rounded-2xl ${settings.orders_enabled ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                <Power size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-gray-900">Ordering System</h3>
                <p className="text-sm font-medium text-gray-400">Enable or disable new orders globally.</p>
              </div>
            </div>
            <button 
              onClick={() => setSettings({...settings, orders_enabled: !settings.orders_enabled})}
              className={`w-16 h-8 rounded-full transition-all relative ${settings.orders_enabled ? 'bg-green-600' : 'bg-red-600'}`}
            >
              <motion.div 
                animate={{ x: settings.orders_enabled ? 36 : 4 }}
                className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-sm"
              />
            </button>
          </div>
          {!settings.orders_enabled && (
            <div className="flex items-center space-x-3 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold">
              <AlertTriangle size={18} />
              <span>New orders are currently disabled for all customers.</span>
            </div>
          )}
        </motion.div>

        {/* Operating Hours */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-soft"
        >
          <div className="flex items-center space-x-4 mb-8">
            <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
              <Clock size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-gray-900">Operating Hours</h3>
              <p className="text-sm font-medium text-gray-400">Set the time range for accepting orders.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Start Time</label>
              <input 
                type="time" 
                className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-lg font-black focus:ring-2 focus:ring-orange-500/20"
                value={settings.order_start_time}
                onChange={e => setSettings({...settings, order_start_time: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">End Time</label>
              <input 
                type="time" 
                className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-lg font-black focus:ring-2 focus:ring-orange-500/20"
                value={settings.order_end_time}
                onChange={e => setSettings({...settings, order_end_time: e.target.value})}
              />
            </div>
          </div>
        </motion.div>

        {/* Financial Settings */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-soft"
        >
          <div className="flex items-center space-x-4 mb-8">
            <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl">
              <DollarSign size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-gray-900">Financial & Delivery</h3>
              <p className="text-sm font-medium text-gray-400">Configure taxes, fees, and delivery pricing.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">GST (%)</label>
              <input 
                type="number" 
                className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-lg font-black focus:ring-2 focus:ring-orange-500/20"
                value={settings.gst_percentage}
                onChange={e => setSettings({...settings, gst_percentage: Number(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Other Fees (₹)</label>
              <input 
                type="number" 
                className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-lg font-black focus:ring-2 focus:ring-orange-500/20"
                value={settings.other_fees}
                onChange={e => setSettings({...settings, other_fees: Number(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Delivery Price / KM (₹)</label>
              <input 
                type="number" 
                className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-lg font-black focus:ring-2 focus:ring-orange-500/20"
                value={settings.delivery_price_per_km}
                onChange={e => setSettings({...settings, delivery_price_per_km: Number(e.target.value)})}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Shop Latitude</label>
                <button 
                  onClick={() => {
                    if (navigator.geolocation) {
                      navigator.geolocation.getCurrentPosition(pos => {
                        setSettings({...settings, shop_latitude: pos.coords.latitude, shop_longitude: pos.coords.longitude});
                      });
                    }
                  }}
                  className="text-[10px] font-black text-orange-600 hover:underline"
                >
                  Detect My Location
                </button>
              </div>
              <input 
                type="number" 
                step="any"
                className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                value={settings.shop_latitude}
                onChange={e => setSettings({...settings, shop_latitude: Number(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Shop Longitude</label>
              <input 
                type="number" 
                step="any"
                className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                value={settings.shop_longitude}
                onChange={e => setSettings({...settings, shop_longitude: Number(e.target.value)})}
              />
            </div>
          </div>

          <div className="mt-8 space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Admin Notification Mobile</label>
            <input 
              type="text" 
              className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
              value={settings.admin_notification_mobile}
              onChange={e => setSettings({...settings, admin_notification_mobile: e.target.value})}
            />
          </div>
        </motion.div>

        {/* Maintenance Mode */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-soft"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`p-4 rounded-2xl ${settings.maintenance_mode ? 'bg-orange-50 text-orange-600' : 'bg-gray-50 text-gray-400'}`}>
                <Shield size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-gray-900">Maintenance Mode</h3>
                <p className="text-sm font-medium text-gray-400">Show a maintenance screen to all users.</p>
              </div>
            </div>
            <button 
              onClick={() => setSettings({...settings, maintenance_mode: !settings.maintenance_mode})}
              className={`w-16 h-8 rounded-full transition-all relative ${settings.maintenance_mode ? 'bg-orange-600' : 'bg-gray-200'}`}
            >
              <motion.div 
                animate={{ x: settings.maintenance_mode ? 36 : 4 }}
                className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-sm"
              />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminSettings;
