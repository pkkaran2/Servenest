import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Truck, CheckCircle, MapPin, Phone, Clock, User, PackagePlus, ExternalLink, Navigation, History } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import io from 'socket.io-client';
import DeliveryMap from '../components/DeliveryMap';
import LocationTracker from '../components/LocationTracker';
import OrderHistoryModal from '../components/OrderHistoryModal';

const socket = io();

const DeliveryDashboard = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [availableOrders, setAvailableOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updateLoading, setUpdateLoading] = useState<number | null>(null);
  const [assignLoading, setAssignLoading] = useState<number | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  useEffect(() => {
    fetchData();

    socket.on('orderUpdate', () => {
      fetchData();
    });

    socket.on('newOrder', () => {
      fetchData();
    });

    return () => {
      socket.off('orderUpdate');
      socket.off('newOrder');
    };
  }, []);

  const fetchData = async () => {
    try {
      const [assignedRes, availableRes] = await Promise.all([
        api.get('/orders/delivery'),
        api.get('/orders/available-deliveries')
      ]);
      setOrders(assignedRes.data);
      setAvailableOrders(availableRes.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleSelfAssign = async (orderId: number) => {
    setAssignLoading(orderId);
    try {
      await api.post('/orders/self-assign', { orderId });
      toast.success('Order successfully assigned to you!');
      fetchData(); // Refresh both lists
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to assign order');
    } finally {
      setAssignLoading(null);
    }
  };

  const handleStatusUpdate = async (orderId: number, status: string) => {
    setUpdateLoading(orderId);
    try {
      await api.post('/orders/update-status', { orderId, status });
      setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
      toast.success(`Order status updated to ${status.replace('_', ' ')}`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdateLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 pb-12 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  const activeOrders = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
  const pastOrders = orders.filter(o => o.status === 'delivered' || o.status === 'cancelled');

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-gray-900 mb-2">Delivery Dashboard</h1>
            <p className="text-gray-500 font-medium">Manage your assigned deliveries and find new ones.</p>
          </div>
          <button
            onClick={() => setIsHistoryModalOpen(true)}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-white border border-gray-100 rounded-2xl font-bold text-gray-900 hover:bg-gray-50 transition-all shadow-soft"
          >
            <History size={20} className="text-orange-600" />
            <span>View Full History</span>
          </button>
        </div>

        {/* Location Tracking Card */}
        <LocationTracker />

        <div className="space-y-12">
          {/* Map Section */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Navigation className="mr-2 text-blue-600" size={24} />
              Live Delivery Map
            </h2>
            <DeliveryMap orders={activeOrders} />
          </section>

          {/* Available Deliveries */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <PackagePlus className="mr-2 text-blue-600" size={24} />
              Available Orders
              <span className="ml-3 bg-blue-100 text-blue-600 text-sm py-1 px-3 rounded-full">
                {availableOrders.length}
              </span>
            </h2>

            {availableOrders.length === 0 ? (
              <div className="bg-white p-8 rounded-3xl border border-gray-100 text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                  <CheckCircle size={32} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">No available orders right now</h3>
                <p className="text-gray-500">Wait for new orders to be prepared by the restaurant.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableOrders.map((order, i) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white p-6 rounded-3xl border border-blue-100 shadow-soft relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-16 h-16 bg-blue-50 rounded-bl-full -z-10"></div>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-bold text-gray-400">Order #{order.id}</span>
                          <Link to={`/order-tracking/${order.id}`} className="text-blue-600 hover:text-blue-700" title="View Details">
                            <ExternalLink size={14} />
                          </Link>
                        </div>
                        <h3 className="text-xl font-black text-gray-900 mt-1">₹{order.totalAmount}</h3>
                      </div>
                      <span className="bg-blue-100 text-blue-600 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                        {order.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-start">
                        <MapPin size={16} className="text-gray-400 mt-0.5 mr-3 shrink-0" />
                        <span className="text-sm font-medium text-gray-600 leading-relaxed">{order.address}</span>
                      </div>
                      <div className="flex items-start">
                        <Clock size={16} className="text-gray-400 mt-0.5 mr-3 shrink-0" />
                        <span className="text-sm font-medium text-gray-600 leading-relaxed">
                          {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                      <button
                        onClick={() => handleSelfAssign(order.id)}
                        disabled={assignLoading === order.id}
                        className="w-full py-3 px-4 rounded-xl text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex justify-center items-center"
                      >
                        {assignLoading === order.id ? (
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        ) : (
                          <>
                            <Truck size={18} className="mr-2" /> Accept Delivery
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {/* Active Deliveries */}
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Truck className="mr-2 text-orange-600" size={24} />
              Active Deliveries
              <span className="ml-3 bg-orange-100 text-orange-600 text-sm py-1 px-3 rounded-full">
                {activeOrders.length}
              </span>
            </h2>

            {activeOrders.length === 0 ? (
              <div className="bg-white p-8 rounded-3xl border border-gray-100 text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                  <CheckCircle size={32} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">No active deliveries</h3>
                <p className="text-gray-500">You're all caught up! Accept a new delivery above.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeOrders.map((order, i) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white p-6 rounded-3xl border border-gray-100 shadow-soft"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-bold text-gray-400">Order #{order.id}</span>
                          <Link to={`/order-tracking/${order.id}`} className="text-orange-600 hover:text-orange-700" title="View Details">
                            <ExternalLink size={14} />
                          </Link>
                        </div>
                        <h3 className="text-xl font-black text-gray-900 mt-1">₹{order.totalAmount}</h3>
                      </div>
                      <span className="bg-orange-100 text-orange-600 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                        {order.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-start">
                        <User size={16} className="text-gray-400 mt-0.5 mr-3 shrink-0" />
                        <span className="text-sm font-bold text-gray-900">{order.customer?.name}</span>
                      </div>
                      <div className="flex items-start">
                        <Phone size={16} className="text-gray-400 mt-0.5 mr-3 shrink-0" />
                        <span className="text-sm font-bold text-gray-600">{order.customer?.phone}</span>
                      </div>
                      <div className="flex items-start">
                        <MapPin size={16} className="text-gray-400 mt-0.5 mr-3 shrink-0" />
                        <span className="text-sm font-medium text-gray-600 leading-relaxed">{order.address}</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                      <p className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">Update Status</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleStatusUpdate(order.id, 'picked_up')}
                          disabled={order.status === 'picked_up' || order.status === 'out_for_delivery' || updateLoading === order.id}
                          className={`py-2 px-4 rounded-xl text-sm font-bold transition-all ${
                            order.status === 'picked_up' || order.status === 'out_for_delivery'
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                          }`}
                        >
                          Picked Up
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(order.id, 'out_for_delivery')}
                          disabled={order.status === 'out_for_delivery' || updateLoading === order.id}
                          className={`py-2 px-4 rounded-xl text-sm font-bold transition-all ${
                            order.status === 'out_for_delivery'
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-orange-50 text-orange-600 hover:bg-orange-100'
                          }`}
                        >
                          On the Way
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(order.id, 'delivered')}
                          disabled={updateLoading === order.id}
                          className="col-span-2 py-3 px-4 rounded-xl text-sm font-bold bg-green-600 text-white hover:bg-green-700 transition-all shadow-lg shadow-green-100 flex justify-center items-center"
                        >
                          {updateLoading === order.id ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          ) : (
                            <>
                              <CheckCircle size={18} className="mr-2" /> Mark as Delivered
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {/* Past Deliveries */}
          {pastOrders.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <Clock className="mr-2 text-gray-400" size={24} />
                  Recent Past Deliveries
                </h2>
                <button
                  onClick={() => setIsHistoryModalOpen(true)}
                  className="text-sm font-bold text-orange-600 hover:text-orange-700 flex items-center"
                >
                  View All <ExternalLink size={14} className="ml-1" />
                </button>
              </div>
              <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-soft">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100">
                        <th className="py-4 px-6 text-xs font-black text-gray-400 uppercase tracking-widest">Order ID</th>
                        <th className="py-4 px-6 text-xs font-black text-gray-400 uppercase tracking-widest">Customer</th>
                        <th className="py-4 px-6 text-xs font-black text-gray-400 uppercase tracking-widest">Amount</th>
                        <th className="py-4 px-6 text-xs font-black text-gray-400 uppercase tracking-widest">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pastOrders.slice(0, 5).map((order) => (
                        <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <td className="py-4 px-6 text-sm font-bold text-gray-900">#{order.id}</td>
                          <td className="py-4 px-6 text-sm font-medium text-gray-600">{order.customer?.name}</td>
                          <td className="py-4 px-6 text-sm font-black text-gray-900">₹{order.totalAmount}</td>
                          <td className="py-4 px-6">
                            <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${
                              order.status === 'delivered' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Order History Modal */}
      <OrderHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        orders={pastOrders}
      />
    </div>
  );
};

export default DeliveryDashboard;
