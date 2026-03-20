import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, CheckCircle, Clock, Truck, MapPin, XCircle, Phone, ArrowLeft, ShoppingBag, Star, MessageSquare, X, Navigation } from 'lucide-react';
import io from 'socket.io-client';
import Breadcrumbs from '../components/Breadcrumbs';
import TrackingMap from '../components/TrackingMap';
import api from '../services/api';
import toast from 'react-hot-toast';

const socket = io();

const DeliveryReviewModal = ({ order, isOpen, onClose, onSuccess }: any) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/delivery-reviews', {
        orderId: order.id,
        rating,
        comment
      });
      toast.success('Thank you for reviewing our delivery partner!');
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-[3rem] p-8 max-w-md w-full shadow-2xl relative"
      >
        <button onClick={onClose} className="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full transition-colors">
          <X size={24} />
        </button>

        <div className="text-center space-y-6">
          <div className="w-20 h-20 bg-orange-50 text-orange-600 rounded-3xl flex items-center justify-center mx-auto">
            <Truck size={40} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900">Review Delivery</h2>
            <p className="text-gray-500 font-medium mt-1">How was your experience with {order.deliveryPartner?.name}?</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex justify-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    size={40}
                    className={star <= rating ? 'text-orange-500 fill-orange-500' : 'text-gray-200'}
                  />
                </button>
              ))}
            </div>

            <textarea
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us about the delivery..."
              className="w-full p-6 bg-gray-50 border border-gray-100 rounded-3xl focus:ring-2 focus:ring-orange-600 outline-none min-h-[120px] font-medium"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black text-lg hover:bg-orange-600 transition-all shadow-xl disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

const OrderTracking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeliveryReviewOpen, setIsDeliveryReviewOpen] = useState(false);
  const [hasReviewedDelivery, setHasReviewedDelivery] = useState(false);

  const fetchOrder = async () => {
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data);
      // Check if delivery review already exists
      if (data.deliveryReview) {
        setHasReviewedDelivery(true);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();

    socket.emit('joinOrder', id);
    socket.on('orderUpdate', (data) => {
      if (data.orderId.toString() === id) {
        setOrder((prev: any) => prev ? { ...prev, status: data.status } : null);
      }
    });

    socket.on('locationUpdate', (data) => {
      if (data.orderId.toString() === id) {
        setOrder((prev: any) => {
          if (!prev) return null;
          return {
            ...prev,
            deliveryPartner: {
              ...prev.deliveryPartner,
              lat: data.lat,
              lng: data.lng
            }
          };
        });
      }
    });

    return () => {
      socket.off('orderUpdate');
      socket.off('locationUpdate');
    };
  }, [id]);

  const steps = [
    { id: 'pending', label: 'Order Placed', icon: <Package size={24} /> },
    { id: 'accepted', label: 'Accepted', icon: <CheckCircle size={24} /> },
    { id: 'preparing', label: 'Preparing', icon: <Clock size={24} /> },
    { id: 'picked_up', label: 'Picked Up', icon: <ShoppingBag size={24} /> },
    { id: 'out_for_delivery', label: 'Out for Delivery', icon: <Truck size={24} /> },
    { id: 'delivered', label: 'Delivered', icon: <MapPin size={24} /> }
  ];

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="animate-spin w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gray-500 font-medium">Loading tracking details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <XCircle size={64} className="text-red-500 mx-auto mb-6" />
        <h2 className="text-2xl font-black text-gray-900 mb-4">Order Not Found</h2>
        <p className="text-gray-500 mb-8">{error || "We couldn't find the order you're looking for."}</p>
        <Link to="/profile" className="inline-flex items-center space-x-2 text-orange-600 font-bold hover:underline">
          <ArrowLeft size={18} />
          <span>Back to My Orders</span>
        </Link>
      </div>
    );
  }

  const currentStepIndex = steps.findIndex(s => s.id === order.status);

  if (order.status === 'cancelled') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <Breadcrumbs />
        <div className="bg-white p-12 rounded-[3rem] border border-gray-100 shadow-soft">
          <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8 text-red-600">
            <XCircle size={48} />
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-4">Order Cancelled</h1>
          <p className="text-gray-500 font-medium mb-8 max-w-md mx-auto">
            We're sorry, but your order #{id} has been cancelled. If you have any questions, please contact our support.
          </p>
          <Link 
            to="/menu"
            className="inline-block bg-orange-600 text-white px-8 py-4 rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-lg shadow-orange-100"
          >
            Order Something Else
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Breadcrumbs />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Track Order #{id}</h1>
          <p className="text-gray-500 font-medium">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
        </div>
        <div className="bg-orange-100 text-orange-700 px-4 py-2 rounded-full font-bold text-sm self-start md:self-center">
          {order.status.replace('_', ' ').toUpperCase()}
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Tracking Steps */}
        <div className="lg:col-span-2 space-y-8">
          {/* Review Section for Delivered Orders */}
          {order.status === 'delivered' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-100 space-y-8"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center">
                    <CheckCircle size={32} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-gray-900">Order Delivered!</h2>
                    <p className="text-gray-500 font-medium">How was your experience?</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                {/* Delivery Partner Review */}
                <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center">
                      <Truck size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-black text-gray-900">Delivery Partner</p>
                      <p className="text-xs font-medium text-gray-500">{order.deliveryPartner?.name || 'Delivery Partner'}</p>
                    </div>
                  </div>
                  {hasReviewedDelivery ? (
                    <div className="flex items-center space-x-2 text-green-600 font-bold text-sm bg-green-50 px-4 py-2 rounded-full">
                      <CheckCircle size={16} />
                      <span>Reviewed</span>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setIsDeliveryReviewOpen(true)}
                      className="bg-gray-900 text-white px-6 py-3 rounded-xl font-black text-xs hover:bg-orange-600 transition-all shadow-lg shadow-gray-100"
                    >
                      Review Delivery
                    </button>
                  )}
                </div>

                {/* Product Reviews */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-gray-400 ml-2">Review Products</h3>
                  <div className="grid gap-4">
                    {order.items?.map((item: any) => {
                      const isReviewed = order.reviews?.some((r: any) => r.productId === item.productId);
                      return (
                        <div key={item.id} className="p-4 bg-white rounded-2xl border border-gray-100 flex items-center justify-between group hover:border-orange-200 transition-all">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-50">
                              <img src={item.product?.image} alt={item.product?.name} className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <p className="text-sm font-black text-gray-900">{item.product?.name}</p>
                              <p className="text-xs font-medium text-gray-400">₹{item.price}</p>
                            </div>
                          </div>
                          {isReviewed ? (
                            <div className="flex items-center space-x-2 text-green-600 font-bold text-xs bg-green-50 px-3 py-1.5 rounded-full">
                              <CheckCircle size={14} />
                              <span>Reviewed</span>
                            </div>
                          ) : (
                            <button 
                              onClick={() => navigate(`/product/${item.productId}`, { state: { orderId: order.id } })}
                              className="bg-orange-50 text-orange-600 px-4 py-2 rounded-xl font-black text-xs hover:bg-orange-600 hover:text-white transition-all"
                            >
                              Review
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          <div className="bg-white p-8 rounded-[2.5rem] shadow-soft border border-gray-100">
            {/* Real-time Map Integration */}
            {(order.status === 'out_for_delivery' || order.status === 'picked_up' || order.status === 'preparing' || order.status === 'accepted') && (
              <div className="mb-8">
                <TrackingMap 
                  orderId={id!} 
                  customerAddress={order.address} 
                  deliveryPartnerLocation={order.deliveryPartner ? { lat: order.deliveryPartner.lat, lng: order.deliveryPartner.lng } : null}
                  status={order.status}
                />
              </div>
            )}

            <div className="relative">
              {/* Progress Line */}
              <div className="absolute left-6 top-0 bottom-0 w-1 bg-gray-100 -z-10"></div>
              <div 
                className="absolute left-6 top-0 w-1 bg-orange-600 -z-10 transition-all duration-1000"
                style={{ height: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
              ></div>

              <div className="space-y-12">
                {steps.map((step, index) => {
                  const isCompleted = index <= currentStepIndex;
                  const isCurrent = index === currentStepIndex;

                  return (
                    <div key={step.id} className="flex items-center">
                      <motion.div 
                        initial={false}
                        animate={{
                          scale: isCurrent ? 1.2 : 1,
                          backgroundColor: isCompleted ? '#ea580c' : '#ffffff',
                          color: isCompleted ? '#ffffff' : '#9ca3af',
                          borderColor: isCompleted ? '#ea580c' : '#f3f4f6'
                        }}
                        className={`w-12 h-12 rounded-full flex items-center justify-center shadow-sm border-2 transition-all duration-500`}
                      >
                        {isCurrent ? (
                          <motion.div
                            animate={{ rotate: [0, 10, -10, 0] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                          >
                            {step.icon}
                          </motion.div>
                        ) : (
                          step.icon
                        )}
                      </motion.div>
                      <div className="ml-6">
                        <h3 className={`text-lg font-black transition-colors duration-500 ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                          {step.label}
                        </h3>
                        {isCurrent && (
                          <motion.div 
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center space-x-2 text-orange-600 text-sm font-bold mt-1"
                          >
                            <div className="w-2 h-2 bg-orange-600 rounded-full animate-ping" />
                            <span>Current Status</span>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Delivery Partner Info */}
          {order.deliveryPartner && (
            <div className="bg-white p-8 rounded-[2.5rem] shadow-soft border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600">
                    <Truck size={32} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Delivery Partner</p>
                    <h4 className="text-xl font-black text-gray-900">{order.deliveryPartner.name}</h4>
                  </div>
                </div>
                <a 
                  href={`tel:${order.deliveryPartner.phone}`}
                  className="w-12 h-12 bg-green-600 text-white rounded-2xl flex items-center justify-center hover:bg-green-700 transition-all shadow-lg shadow-green-100"
                >
                  <Phone size={20} />
                </a>
              </div>
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <p className="text-sm font-medium text-gray-500 flex items-center">
                  <Clock size={16} className="mr-2 text-orange-500" />
                  {order.status === 'delivered' ? 'Order delivered successfully!' : 'Your delivery partner is on the way!'}
                </p>
              </div>
            </div>
          )}

          <div className="bg-white p-8 rounded-[2.5rem] shadow-soft border border-gray-100">
            <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center space-x-2">
              <Package size={20} className="text-orange-600" />
              <span>Order Details</span>
            </h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Payment Method</p>
                <p className="text-sm font-bold text-gray-900 uppercase">{order.paymentMethod.replace('_', ' ')}</p>
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Payment Status</p>
                <p className={`text-sm font-bold ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-orange-600'} uppercase`}>
                  {order.paymentStatus}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Order Date</p>
                <p className="text-sm font-bold text-gray-900">
                  {new Date(order.createdAt).toLocaleString([], { dateStyle: 'long', timeStyle: 'short' })}
                </p>
              </div>
            </div>
          </div>

          {order.status !== 'delivered' && (
            <div className="p-6 bg-orange-50 rounded-3xl border border-orange-100">
              <p className="text-orange-800 font-bold text-center flex items-center justify-center space-x-2">
                <Clock size={18} />
                <span>Estimated delivery in 20-30 mins</span>
              </p>
            </div>
          )}

          <div className="bg-gray-900 p-8 rounded-[2.5rem] text-white shadow-xl shadow-gray-200">
            <h3 className="text-xl font-black mb-2">Need help with your order?</h3>
            <p className="text-gray-400 text-sm mb-6 font-medium">Our support team is available 24/7 to assist you with any issues.</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="flex-1 bg-white text-gray-900 py-4 rounded-2xl font-bold text-sm hover:bg-gray-100 transition-all">
                Chat with Support
              </button>
              <button className="flex-1 bg-gray-800 text-white py-4 rounded-2xl font-bold text-sm hover:bg-gray-700 transition-all border border-gray-700">
                Call Us
              </button>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-soft border border-gray-100">
            <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center space-x-2">
              <ShoppingBag size={20} className="text-orange-600" />
              <span>Order Summary</span>
            </h3>
            
            <div className="space-y-4 mb-6">
              {order.items?.map((item: any) => (
                <div key={item.id} className="flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-xs font-bold text-gray-400 overflow-hidden">
                      {item.product?.image ? (
                        <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                      ) : (
                        item.quantity
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{item.product?.name || 'Product'}</p>
                      <p className="text-xs font-medium text-gray-400">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-gray-900">₹{item.price * item.quantity}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-50 pt-6 space-y-3">
              <div className="flex justify-between text-sm font-medium text-gray-500">
                <span>Subtotal</span>
                <span>₹{order.subtotal}</span>
              </div>
              <div className="flex justify-between text-sm font-medium text-gray-500">
                <span>Delivery Fee</span>
                <span>₹{order.deliveryFee}</span>
              </div>
              <div className="flex justify-between text-sm font-medium text-gray-500">
                <span>Taxes & Fees</span>
                <span>₹{order.gstAmount + order.otherFees}</span>
              </div>
              <div className="flex justify-between text-lg font-black text-gray-900 pt-3 border-t border-gray-50">
                <span>Total</span>
                <span className="text-orange-600">₹{order.totalAmount}</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] shadow-soft border border-gray-100">
            <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center space-x-2">
              <MapPin size={18} className="text-orange-600" />
              <span>Delivery Address</span>
            </h3>
            <p className="text-sm font-medium text-gray-500 leading-relaxed">
              {order.address}
            </p>
          </div>
        </div>
      </div>

      <DeliveryReviewModal 
        order={order} 
        isOpen={isDeliveryReviewOpen} 
        onClose={() => setIsDeliveryReviewOpen(false)}
        onSuccess={() => setHasReviewedDelivery(true)}
      />
    </div>
  );
};

export default OrderTracking;
