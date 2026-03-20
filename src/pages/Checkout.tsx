import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Banknote, QrCode, Globe, CheckCircle2, ChevronRight, MapPin, Info, Loader2 } from 'lucide-react';
import { RootState } from '../redux/store';
import api from '../services/api';
import { clearCart } from '../redux/slices/cartSlice';
import { calculateDistance } from '../utils/distance';
import Breadcrumbs from '../components/Breadcrumbs';

const Checkout = () => {
  const { items, totalAmount } = useSelector((state: RootState) => state.cart);
  const { user } = useSelector((state: RootState) => state.auth);
  const [address, setAddress] = useState(user?.address || '');
  const [paymentMethod, setPaymentMethod] = useState<string>('cod');
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<any>(null);
  
  const [settings, setSettings] = useState<any>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await api.get('/admin/settings');
        setSettings(data);
      } catch (error) {
        console.error('Error fetching settings:', error);
      } finally {
        setLoadingSettings(false);
      }
    };
    fetchSettings();
  }, []);

  useEffect(() => {
    if (settings && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const d = calculateDistance(
          settings.shop_latitude,
          settings.shop_longitude,
          position.coords.latitude,
          position.coords.longitude
        );
        setDistance(d);
      }, (err) => {
        console.warn('Geolocation error:', err);
      });
    }
  }, [settings]);

  const gst = settings ? (totalAmount * settings.gst_percentage) / 100 : 0;
  const otherFees = settings ? settings.other_fees : 0;
  const deliveryFee = (settings && distance !== null) ? distance * settings.delivery_price_per_km : 0;
  const finalTotal = totalAmount + gst + otherFees + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!address) return alert('Please provide a delivery address');
    
    // Check availability
    for (const item of items) {
      if (!item.isAvailable) {
        return alert(`${item.name} is currently out of stock. Please remove it from your cart.`);
      }
    }

    setLoading(true);
    try {
      // Get current position for order coordinates
      let lat = null;
      let lng = null;
      
      if (navigator.geolocation) {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject);
        });
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
      }

      const { data } = await api.post('/orders/create', {
        items,
        subtotal: totalAmount,
        gstAmount: gst,
        otherFees,
        deliveryFee,
        distance,
        totalAmount: finalTotal,
        paymentMethod: paymentMethod === 'cod' ? 'cod' : 'razorpay', // Map to backend enum
        address,
        lat,
        lng
      });

      if (paymentMethod !== 'cod') {
        const options = {
          key: 'rzp_test_xxxx', // Should come from env
          amount: data.rzpOrder.amount,
          currency: 'INR',
          name: 'ServeNest',
          description: 'Food Order',
          order_id: data.rzpOrder.id,
          handler: async (response: any) => {
            setOrderSuccess(data.order);
            dispatch(clearCart());
          },
          prefill: {
            name: user.name,
            email: user.email,
            contact: user.phone
          },
          theme: { color: '#EA580C' }
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } else {
        setOrderSuccess(data.order);
        dispatch(clearCart());
      }
    } catch (error) {
      console.error('Order error:', error);
      alert('Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <div className="bg-white p-12 rounded-[3rem] border border-gray-100 shadow-soft">
          <div className="w-24 h-24 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 size={48} />
          </div>
          <h1 className="text-4xl font-black text-gray-900 mb-4">Order Confirmed!</h1>
          <p className="text-gray-500 font-medium mb-12">
            Your order <span className="text-orange-600 font-bold">#{orderSuccess.id}</span> has been successfully placed.
            We'll notify you when it's out for delivery.
          </p>

          <div className="bg-gray-50 p-8 rounded-[2rem] text-left mb-12">
            <h3 className="text-lg font-black text-gray-900 mb-6">Invoice Summary</h3>
            <div className="space-y-4 text-sm font-bold text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{orderSuccess.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST ({settings?.gst_percentage}%)</span>
                <span>₹{orderSuccess.gstAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Other Fees</span>
                <span>₹{orderSuccess.otherFees.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>₹{orderSuccess.deliveryFee.toFixed(2)}</span>
              </div>
              <div className="pt-4 border-t border-gray-200 flex justify-between text-xl font-black text-gray-900">
                <span>Total Paid</span>
                <span>₹{orderSuccess.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col space-y-4">
            <button 
              onClick={() => navigate(`/order-tracking/${orderSuccess.id}`)}
              className="w-full bg-orange-600 text-white py-5 rounded-2xl font-bold text-lg hover:bg-orange-700 transition shadow-lg shadow-orange-200"
            >
              Track Order
            </button>
            <button 
              onClick={() => navigate('/menu')}
              className="w-full bg-white text-gray-600 py-5 rounded-2xl font-bold text-lg hover:bg-gray-50 transition border border-gray-100"
            >
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  const paymentOptions = [
    { id: 'cod', label: 'Cash on Delivery', icon: <Banknote size={24} />, description: 'Pay when you receive' },
    { id: 'upi', label: 'UPI / PhonePe / GPay', icon: <Smartphone size={24} />, description: 'Fast & Secure' },
    { id: 'card', label: 'Credit / Debit Card', icon: <CreditCard size={24} />, description: 'All major cards' },
    { id: 'qr', label: 'Scan & Pay', icon: <QrCode size={24} />, description: 'Instant QR' },
    { id: 'netbanking', label: 'Net Banking', icon: <Globe size={24} />, description: 'All major banks' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <Breadcrumbs />

      <h1 className="text-4xl font-black text-gray-900 mb-12 leading-none">Complete Your Order</h1>
      
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          {/* Delivery Address */}
          <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-soft">
            <div className="flex items-center space-x-4 mb-8">
              <div className="p-4 bg-orange-50 text-orange-600 rounded-2xl">
                <MapPin size={24} />
              </div>
              <div>
                <h2 className="text-xl font-black text-gray-900">Delivery Address</h2>
                <p className="text-sm font-medium text-gray-400">Where should we deliver your food?</p>
              </div>
            </div>
            <textarea 
              className="w-full p-6 bg-gray-50 border-none rounded-[2rem] focus:ring-2 focus:ring-orange-500/20 focus:outline-none h-40 text-sm font-bold placeholder:text-gray-300"
              placeholder="Enter your full address with landmark..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          {/* Payment Methods */}
          <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-soft">
            <div className="flex items-center space-x-4 mb-8">
              <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
                <CreditCard size={24} />
              </div>
              <div>
                <h2 className="text-xl font-black text-gray-900">Payment Method</h2>
                <p className="text-sm font-medium text-gray-400">Choose your preferred way to pay.</p>
              </div>
            </div>
            
            <div className="grid gap-4">
              {paymentOptions.map((option) => (
                <button 
                  key={option.id}
                  onClick={() => setPaymentMethod(option.id)}
                  className={`flex items-center justify-between p-6 rounded-[2rem] border-2 transition-all ${
                    paymentMethod === option.id 
                      ? 'border-orange-600 bg-orange-50/50' 
                      : 'border-gray-50 bg-white hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-6">
                    <div className={`p-4 rounded-2xl ${paymentMethod === option.id ? 'bg-orange-600 text-white' : 'bg-gray-50 text-gray-400'}`}>
                      {option.icon}
                    </div>
                    <div className="text-left">
                      <h4 className="font-black text-gray-900">{option.label}</h4>
                      <p className="text-xs font-medium text-gray-400">{option.description}</p>
                    </div>
                  </div>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${paymentMethod === option.id ? 'border-orange-600' : 'border-gray-200'}`}>
                    {paymentMethod === option.id && <div className="w-3 h-3 bg-orange-600 rounded-full" />}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="space-y-8">
          <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-soft h-fit sticky top-24">
            <h2 className="text-2xl font-black text-gray-900 mb-8">Order Summary</h2>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-sm font-bold text-gray-400">
                <span>Subtotal</span>
                <span>₹{totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-gray-400">
                <div className="flex items-center space-x-1">
                  <span>GST ({settings?.gst_percentage}%)</span>
                  <Info size={14} className="text-gray-200" />
                </div>
                <span>₹{gst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-gray-400">
                <span>Other Fees</span>
                <span>₹{otherFees.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-gray-400">
                <div className="flex items-center space-x-1">
                  <span>Delivery Fee</span>
                  {distance !== null && <span className="text-[10px] opacity-50">({distance.toFixed(1)} km)</span>}
                </div>
                <span>₹{deliveryFee.toFixed(2)}</span>
              </div>
              <div className="pt-6 border-t border-gray-100 flex justify-between text-2xl font-black text-gray-900">
                <span>Total</span>
                <span>₹{finalTotal.toFixed(2)}</span>
              </div>
            </div>
            
            <button 
              onClick={handlePlaceOrder}
              disabled={loading}
              className="w-full bg-orange-600 text-white py-6 rounded-[2rem] font-black text-lg hover:bg-orange-700 transition shadow-xl shadow-orange-200 disabled:opacity-50 flex items-center justify-center space-x-3"
            >
              {loading ? <Loader2 className="animate-spin" size={24} /> : <span>Place Order</span>}
            </button>

            {distance === null && (
              <div className="mt-6 text-center">
                <button 
                  onClick={() => {
                    if (navigator.geolocation) {
                      navigator.geolocation.getCurrentPosition((position) => {
                        const d = calculateDistance(
                          settings.shop_latitude,
                          settings.shop_longitude,
                          position.coords.latitude,
                          position.coords.longitude
                        );
                        setDistance(d);
                      }, (err) => {
                        alert('Could not detect location. Please enable location permissions.');
                      });
                    }
                  }}
                  className="text-xs font-black text-orange-600 hover:underline flex items-center justify-center space-x-1 mx-auto"
                >
                  <MapPin size={12} />
                  <span>Detect My Location</span>
                </button>
                <p className="mt-2 text-[10px] text-gray-400 font-bold">
                  Enable location for accurate delivery fee calculation.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
