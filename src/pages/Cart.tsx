import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, MapPin, Info } from 'lucide-react';
import { RootState } from '../redux/store';
import { removeFromCart, updateQuantity } from '../redux/slices/cartSlice';
import api from '../services/api';
import { calculateDistance } from '../utils/distance';
import Breadcrumbs from '../components/Breadcrumbs';

const Cart = () => {
  const { items, totalAmount } = useSelector((state: RootState) => state.cart);
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [settings, setSettings] = useState<any>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);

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
      });
    }
  }, [settings]);

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-center flex-col items-center justify-center">
        <ShoppingBag size={64} className="text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link to="/menu" className="bg-orange-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-orange-700 transition">
          Browse Menu
        </Link>
      </div>
    );
  }

  const gst = settings ? (totalAmount * settings.gst_percentage) / 100 : 0;
  const otherFees = settings ? settings.other_fees : 0;
  const deliveryFee = (settings && distance !== null) ? distance * settings.delivery_price_per_km : 0;
  const finalTotal = totalAmount + gst + otherFees + deliveryFee;

  const hasUnavailableItems = items.some(item => !item.isAvailable);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs />
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>
      
      {hasUnavailableItems && (
        <div className="mb-8 p-6 bg-red-50 rounded-[2rem] border border-red-100 flex items-center space-x-4 text-red-600">
          <Info size={24} />
          <p className="font-bold">Some items in your cart are currently unavailable. Please remove them to proceed with your order.</p>
        </div>
      )}
      
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6">
          {items.map((item) => (
            <div key={item.id} className="flex items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
              <img 
                src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'} 
                alt={item.name} 
                className={`w-24 h-24 rounded-xl object-cover ${!item.isAvailable ? 'grayscale opacity-50' : ''}`}
                referrerPolicy="no-referrer"
              />
              <div className="ml-6 flex-grow">
                <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
                <div className="flex items-center space-x-2">
                  <p className="text-orange-600 font-bold">₹{item.price}</p>
                  <span className="text-gray-300 text-xs">× {item.quantity}</span>
                </div>
                <p className="text-sm font-black text-gray-900 mt-1">₹{(item.price * item.quantity).toFixed(2)}</p>
                {!item.isAvailable && (
                  <p className="text-[10px] font-black text-red-500 mt-1 uppercase tracking-widest">Out of Stock</p>
                )}
              </div>
              
              <div className="flex items-center space-x-6">
                <div className="flex items-center bg-gray-50 rounded-2xl p-1 border border-gray-100">
                  <button 
                    onClick={() => dispatch(updateQuantity({ id: item.id, quantity: Math.max(1, item.quantity - 1) }))}
                    className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white hover:shadow-sm text-gray-400 hover:text-orange-600 transition-all"
                  >
                    <Minus size={18} />
                  </button>
                  <span className="w-10 text-center font-black text-gray-900">{item.quantity}</span>
                  <button 
                    onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}
                    className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white hover:shadow-sm text-gray-400 hover:text-orange-600 transition-all"
                  >
                    <Plus size={18} />
                  </button>
                </div>
                <button 
                  onClick={() => dispatch(removeFromCart(item.id))}
                  className="p-3 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                  title="Remove item"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm h-fit">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
          <div className="space-y-4 mb-6">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <div className="flex items-center space-x-1">
                <span>GST ({settings?.gst_percentage || 0}%)</span>
                <Info size={14} className="text-gray-400" />
              </div>
              <span>₹{gst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Other Fees</span>
              <span>₹{otherFees.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <div className="flex items-center space-x-1">
                <span>Delivery Fee</span>
                {distance !== null && (
                  <span className="text-[10px] text-gray-400">({distance.toFixed(1)} km)</span>
                )}
              </div>
              <span>₹{deliveryFee.toFixed(2)}</span>
            </div>
            <div className="border-t border-gray-100 pt-4 flex justify-between text-xl font-bold text-gray-900">
              <span>Total</span>
              <span>₹{finalTotal.toFixed(2)}</span>
            </div>
          </div>
          
          <button 
            onClick={() => navigate(isAuthenticated ? '/checkout' : '/login')}
            disabled={hasUnavailableItems}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
              hasUnavailableItems 
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
              : 'bg-orange-600 text-white hover:bg-orange-700 shadow-lg shadow-orange-100'
            }`}
          >
            {hasUnavailableItems ? 'Remove Unavailable Items' : (isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout')}
          </button>

          {distance === null && (
            <p className="mt-4 text-xs text-gray-400 flex items-center space-x-1">
              <MapPin size={12} />
              <span>Enable location for accurate delivery fee calculation.</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Cart;
