import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Clock, MapPin, Phone, CheckCircle, XCircle, Search, Filter, Loader2, ChevronRight, User, DollarSign, Download, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const Orders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [deliveryPartners, setDeliveryPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [updateLoading, setUpdateLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchOrders();
    fetchDeliveryPartners();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/orders/admin');
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDeliveryPartners = async () => {
    try {
      const { data } = await api.get('/admin/delivery-partners');
      setDeliveryPartners(data);
    } catch (error) {
      console.error('Error fetching delivery partners:', error);
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get('/admin/orders/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'orders.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Export failed');
    }
  };

  const handleStatusUpdate = async (orderId: number, status: string) => {
    setUpdateLoading(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
      alert(`Order #${orderId} marked as ${status}`);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update order status');
    } finally {
      setUpdateLoading(null);
    }
  };

  const handleAssignDelivery = async (orderId: number, deliveryPartnerId: string) => {
    if (!deliveryPartnerId) return;
    setUpdateLoading(orderId);
    try {
      await api.post(`/orders/assign-delivery`, { orderId, deliveryPartnerId });
      setOrders(orders.map(o => o.id === orderId ? { ...o, deliveryPartnerId, status: 'accepted' } : o));
      alert(`Delivery partner assigned successfully`);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to assign delivery partner');
    } finally {
      setUpdateLoading(null);
    }
  };

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.id.toString().includes(searchTerm) || 
                         o.customer?.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchesPayment = paymentFilter === 'all' || o.paymentMethod === paymentFilter;
    
    const orderDate = new Date(o.createdAt);
    const matchesStartDate = !startDate || orderDate >= new Date(startDate);
    const matchesEndDate = !endDate || orderDate <= new Date(endDate + 'T23:59:59');
    
    return matchesSearch && matchesStatus && matchesPayment && matchesStartDate && matchesEndDate;
  });

  const sortedAndFilteredOrders = [...filteredOrders].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (sortBy === 'amount_high') return b.totalAmount - a.totalAmount;
    if (sortBy === 'amount_low') return a.totalAmount - b.totalAmount;
    return 0;
  });

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPaymentFilter('all');
    setStartDate('');
    setEndDate('');
    setSortBy('newest');
  };

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2 leading-none">Order Management</h1>
          <p className="text-gray-500 font-medium">Monitor and process all incoming orders in real-time.</p>
        </div>
        
        <div className="flex flex-wrap gap-4 w-full md:w-auto justify-end">
          <button 
            onClick={handleExport}
            className="flex items-center space-x-2 px-6 py-4 bg-white border border-gray-100 rounded-2xl text-gray-600 hover:text-orange-600 transition-colors shadow-soft font-bold text-sm"
          >
            <Download size={18} />
            <span>Export</span>
          </button>
          
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search ID or customer..." 
              className="pl-12 pr-12 py-4 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/10 w-full lg:w-64 shadow-soft"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XCircle size={18} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 bg-white border border-gray-100 rounded-2xl px-4 py-2 shadow-soft">
            <Filter size={16} className="text-gray-400" />
            <select 
              className="bg-transparent border-none text-sm font-bold text-gray-700 focus:outline-none"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="preparing">Preparing</option>
              <option value="out_for_delivery">Out for Delivery</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="flex items-center gap-2 bg-white border border-gray-100 rounded-2xl px-4 py-2 shadow-soft">
            <DollarSign size={16} className="text-gray-400" />
            <select 
              className="bg-transparent border-none text-sm font-bold text-gray-700 focus:outline-none"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
            >
              <option value="all">All Payments</option>
              <option value="cod">COD</option>
              <option value="razorpay">Razorpay</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
            </select>
          </div>

          <div className="flex items-center gap-2 bg-white border border-gray-100 rounded-2xl px-4 py-2 shadow-soft">
            <Clock size={16} className="text-gray-400" />
            <div className="flex items-center gap-1">
              <input 
                type="date" 
                className="bg-transparent border-none text-xs font-bold text-gray-700 focus:outline-none"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <span className="text-gray-300">-</span>
              <input 
                type="date" 
                className="bg-transparent border-none text-xs font-bold text-gray-700 focus:outline-none"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 bg-white border border-gray-100 rounded-2xl px-4 py-2 shadow-soft">
            <ChevronRight size={16} className="text-gray-400 rotate-90" />
            <select 
              className="bg-transparent border-none text-sm font-bold text-gray-700 focus:outline-none"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="amount_high">Amount: High to Low</option>
              <option value="amount_low">Amount: Low to High</option>
            </select>
          </div>

          {(searchTerm || statusFilter !== 'all' || paymentFilter !== 'all' || startDate || endDate || sortBy !== 'newest') && (
            <button 
              onClick={resetFilters}
              className="px-6 py-4 bg-orange-50 text-orange-600 rounded-2xl font-bold text-sm hover:bg-orange-100 transition-colors shadow-soft"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-48 bg-white rounded-[2.5rem] border border-gray-100 animate-pulse"></div>)}
        </div>
      ) : (
        <div className="space-y-6">
          {sortedAndFilteredOrders.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-16 rounded-[3rem] border border-gray-100 shadow-soft text-center"
            >
              <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8 text-gray-300">
                <Search size={48} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-3">No orders found</h3>
              <p className="text-gray-500 font-medium mb-8 max-w-md mx-auto">
                We couldn't find any orders matching your search criteria. Try adjusting your filters or search terms.
              </p>
              <button 
                onClick={resetFilters}
                className="bg-orange-600 text-white px-8 py-4 rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-lg shadow-orange-100"
              >
                Clear All Filters
              </button>
            </motion.div>
          ) : (
            sortedAndFilteredOrders.map((order, i) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-soft group hover:border-orange-200 transition-all"
              >
                <div className="grid lg:grid-cols-4 gap-8 items-center">
                  {/* Order Info */}
                  <div className="flex items-center space-x-6">
                    <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-orange-50 group-hover:text-orange-600 transition-colors">
                      <Package size={28} />
                    </div>
                    <div>
                      <p className="text-xl font-black text-gray-900 leading-none mb-1">Order #{order.id}</p>
                      <p className="text-sm font-bold text-gray-400 flex items-center">
                        <Clock size={14} className="mr-1" />
                        {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3 text-gray-900">
                      <User size={16} className="text-gray-400" />
                      <span className="text-sm font-black">{order.customer?.name}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-400">
                      <Phone size={16} />
                      <span className="text-xs font-bold">{order.customer?.phone}</span>
                    </div>
                    <div className="flex items-start space-x-3 text-gray-400">
                      <MapPin size={16} className="mt-0.5" />
                      <span className="text-xs font-bold leading-relaxed line-clamp-1">{order.address}</span>
                    </div>
                  </div>

                  {/* Payment & Items */}
                  <div className="flex flex-col items-center lg:items-start">
                    <div className="flex items-center space-x-2 mb-1">
                      <DollarSign size={16} className="text-green-600" />
                      <span className="text-xl font-black text-gray-900">₹{order.totalAmount}</span>
                    </div>
                    <div className="flex flex-col text-[10px] font-bold text-gray-400 mb-2">
                      <span>Sub: ₹{order.subtotal}</span>
                      <span>GST: ₹{order.gstAmount}</span>
                      <span>Fee: ₹{order.otherFees}</span>
                      <span>Del: ₹{order.deliveryFee}</span>
                      <span className="text-orange-600 uppercase mt-1">{order.paymentMethod}</span>
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-600' : 
                      order.status === 'cancelled' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
                    }`}>
                      {order.status.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end space-x-3">
                    <Link 
                      to={`/order-tracking/${order.id}`}
                      className="p-3 bg-gray-50 text-gray-400 rounded-xl hover:bg-orange-600 hover:text-white transition-all flex items-center justify-center"
                      title="Track Order"
                    >
                      <Truck size={20} />
                    </Link>
                    {order.status === 'pending' && (
                      <>
                        <button 
                          onClick={() => handleStatusUpdate(order.id, 'accepted')}
                          disabled={updateLoading === order.id}
                          className="flex-1 lg:flex-none bg-green-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-green-700 transition-all shadow-lg shadow-green-100 flex items-center justify-center"
                        >
                          {updateLoading === order.id ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle size={18} className="mr-2" />}
                          Accept
                        </button>
                        <button 
                          onClick={() => handleStatusUpdate(order.id, 'cancelled')}
                          disabled={updateLoading === order.id}
                          className="flex-1 lg:flex-none bg-red-50 text-red-600 px-6 py-3 rounded-xl font-bold text-sm hover:bg-red-100 transition-all flex items-center justify-center"
                        >
                          {updateLoading === order.id ? <Loader2 className="animate-spin" size={18} /> : <XCircle size={18} className="mr-2" />}
                          Reject
                        </button>
                      </>
                    )}
                    {(order.status === 'accepted' || order.status === 'preparing') && !order.deliveryPartnerId && (
                      <div className="flex items-center bg-gray-50 rounded-xl px-3 py-1 border border-gray-100">
                        <Truck size={16} className="text-gray-400 mr-2" />
                        <select
                          className="bg-transparent border-none text-sm font-bold text-gray-700 focus:ring-0 py-2"
                          onChange={(e) => handleAssignDelivery(order.id, e.target.value)}
                          defaultValue=""
                        >
                          <option value="" disabled>Assign Delivery</option>
                          {deliveryPartners.map(dp => (
                            <option key={dp.id} value={dp.id}>{dp.name}</option>
                          ))}
                        </select>
                      </div>
                    )}
                    {order.deliveryPartnerId && (
                      <div className="flex items-center bg-orange-50 rounded-xl px-4 py-2 border border-orange-100">
                        <Truck size={16} className="text-orange-500 mr-2" />
                        <span className="text-sm font-bold text-orange-700">Assigned</span>
                      </div>
                    )}
                    {order.status !== 'pending' && order.status !== 'delivered' && order.status !== 'cancelled' && (
                      <select 
                        className="bg-gray-50 border-none rounded-xl px-4 py-3 text-sm font-bold text-gray-700 focus:ring-2 focus:ring-orange-500/20"
                        value={order.status}
                        onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                      >
                        <option value="accepted">Accepted</option>
                        <option value="preparing">Preparing</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    )}
                    <button className="p-3 bg-gray-50 text-gray-400 rounded-xl hover:bg-orange-600 hover:text-white transition-all">
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Orders;
