import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, User, MapPin, CheckCircle, XCircle, Clock, IndianRupee } from 'lucide-react';

interface OrderHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: any[];
}

const OrderHistoryModal = ({ isOpen, onClose, orders }: OrderHistoryModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-4xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Header */}
            <div className="p-6 sm:p-8 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900">Complete Order History</h2>
                <p className="text-gray-500 font-medium mt-1">Review all your past and completed deliveries.</p>
              </div>
              <button
                onClick={onClose}
                className="p-3 hover:bg-gray-100 rounded-2xl transition-colors text-gray-400 hover:text-gray-900"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 custom-scrollbar">
              {orders.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                    <Clock size={40} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">No history yet</h3>
                  <p className="text-gray-500">Your completed deliveries will appear here.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-gray-50/50 rounded-3xl border border-gray-100 p-6 hover:border-orange-200 transition-colors group"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                            order.status === 'delivered' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                          }`}>
                            {order.status === 'delivered' ? <CheckCircle size={24} /> : <XCircle size={24} />}
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-black text-gray-400">Order #{order.id}</span>
                              <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                                order.status === 'delivered' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                              }`}>
                                {order.status}
                              </span>
                            </div>
                            <div className="flex items-center text-gray-900 font-black text-lg mt-0.5">
                              <IndianRupee size={16} className="mr-0.5" />
                              {order.totalAmount}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center text-sm font-bold text-gray-500 bg-white px-4 py-2 rounded-xl border border-gray-100">
                          <Calendar size={16} className="mr-2 text-orange-600" />
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-6">
                        <div className="space-y-3">
                          <div className="flex items-start">
                            <User size={16} className="text-gray-400 mt-1 mr-3 shrink-0" />
                            <div>
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Customer</p>
                              <p className="text-sm font-bold text-gray-900">{order.customer?.name || 'Guest User'}</p>
                              <p className="text-xs font-medium text-gray-500">{order.customer?.phone}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex items-start">
                            <MapPin size={16} className="text-gray-400 mt-1 mr-3 shrink-0" />
                            <div>
                              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Delivery Address</p>
                              <p className="text-sm font-medium text-gray-600 leading-relaxed">{order.address}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 sm:p-8 border-t border-gray-100 bg-gray-50 shrink-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-gray-500">
                  Showing {orders.length} total deliveries
                </p>
                <button
                  onClick={onClose}
                  className="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-gray-800 transition-all"
                >
                  Close History
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default OrderHistoryModal;
