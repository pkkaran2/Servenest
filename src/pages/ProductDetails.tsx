import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Star, ArrowLeft, ChevronRight, Eye, MessageSquare, ShieldCheck, Truck, Clock, MapPin } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import api from '../services/api';
import { addToCart } from '../redux/slices/cartSlice';
import { toggleModal } from '../redux/slices/locationSlice';
import Breadcrumbs from '../components/Breadcrumbs';
import toast from 'react-hot-toast';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { currentLocation } = useSelector((state: RootState) => state.location);
  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const { user } = useSelector((state: RootState) => state.auth);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '', suggestion: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [canReview, setCanReview] = useState({ canReview: false, message: '', orderId: null });

  const fetchProduct = async () => {
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
      setActiveImage(data.image);
      
      // Update SEO Meta Tags
      if (data.metaTitle) document.title = `${data.metaTitle} | ServeNest`;
      if (data.metaDescription) {
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) metaDesc.setAttribute('content', data.metaDescription);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkCanReview = async () => {
    if (!user) return;
    try {
      const orderId = location.state?.orderId;
      const { data } = await api.get(`/products/${id}/can-review${orderId ? `?orderId=${orderId}` : ''}`);
      setCanReview(data);
    } catch (error) {
      console.error('Error checking review status:', error);
    }
  };

  const fetchRelatedProducts = async () => {
    try {
      const { data } = await api.get(`/products/${id}/related`);
      setRelatedProducts(data);
    } catch (error) {
      console.error('Error fetching related products:', error);
    }
  };

  useEffect(() => {
    fetchProduct();
    fetchRelatedProducts();
    checkCanReview();
  }, [id, user]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to submit a review');
      return;
    }

    if (!canReview.canReview) {
      toast.error(canReview.message || 'You cannot review this product yet.');
      return;
    }

    setSubmittingReview(true);
    try {
      await api.post(`/products/${id}/reviews`, { ...reviewForm, orderId: canReview.orderId });
      toast.success('Review submitted successfully!');
      setReviewForm({ rating: 5, comment: '', suggestion: '' });
      fetchProduct(); // Refresh product data to show new review
      checkCanReview(); // Refresh review status
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-bold animate-pulse">Loading deliciousness...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-6">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto text-gray-300">
            <ShoppingBag size={48} />
          </div>
          <h2 className="text-3xl font-black text-gray-900">Product not found</h2>
          <button onClick={() => navigate('/menu')} className="bg-orange-600 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-orange-200">
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  const allImages = [product.image, ...(product.images || [])].filter(Boolean);

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % allImages.length);
    setActiveImage(allImages[(currentIndex + 1) % allImages.length]);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
    setActiveImage(allImages[(currentIndex - 1 + allImages.length) % allImages.length]);
  };

  return (
    <div className="bg-gray-50 min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <Breadcrumbs />

        <div className="grid lg:grid-cols-2 gap-16">
          {/* Image Gallery / Carousel */}
          <div className="space-y-6">
            <div className="relative group">
              <motion.div 
                key={activeImage}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="aspect-square rounded-[3rem] overflow-hidden bg-white border border-gray-100 shadow-soft relative"
              >
                <img 
                  src={activeImage} 
                  alt={product.name} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-6 right-6 bg-white/90 backdrop-blur px-4 py-2 rounded-2xl flex items-center space-x-2 shadow-sm">
                  <Star size={16} className="text-orange-500 fill-orange-500" />
                  <span className="text-sm font-black text-gray-900">{product.averageRating?.toFixed(1) || 'N/A'}</span>
                </div>
              </motion.div>

              {allImages.length > 1 && (
                <>
                  <button 
                    onClick={prevImage}
                    className="absolute left-6 top-1/2 -translate-y-1/2 p-4 bg-white/90 backdrop-blur-sm text-gray-900 rounded-2xl shadow-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-orange-600 hover:text-white"
                  >
                    <ArrowLeft size={24} />
                  </button>
                  <button 
                    onClick={nextImage}
                    className="absolute right-6 top-1/2 -translate-y-1/2 p-4 bg-white/90 backdrop-blur-sm text-gray-900 rounded-2xl shadow-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-orange-600 hover:text-white"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}
            </div>
            
            <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
              {allImages.map((img, i) => (
                <button 
                  key={i}
                  onClick={() => {
                    setActiveImage(img);
                    setCurrentIndex(i);
                  }}
                  className={`w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0 ${activeImage === img ? 'border-orange-600 scale-105' : 'border-transparent opacity-60 hover:opacity-100'}`}
                >
                  <img src={img} alt={`${product.name} ${i}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-10">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <span className="bg-orange-100 text-orange-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">
                  {product.category}
                </span>
                <div className="flex items-center space-x-1 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  <Eye size={12} className="text-blue-500" />
                  <span>{product.impressions || 0} Views</span>
                </div>
              </div>
              <h1 className="text-5xl font-black text-gray-900 leading-tight">{product.name}</h1>
              <p className="text-3xl font-black text-orange-600">₹{product.price}</p>
            </div>

            <div className="space-y-6">
              <h3 className="text-sm font-black uppercase tracking-widest text-gray-400">Description</h3>
              <p className="text-gray-500 text-lg leading-relaxed font-medium">
                {product.description}
              </p>
            </div>

            {/* SEO Meta Display (as requested) */}
            {(product.metaTitle || product.metaDescription) && (
              <div className="p-6 bg-white rounded-3xl border border-gray-100 shadow-soft space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">SEO Information</h3>
                {product.metaTitle && (
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Meta Title</p>
                    <p className="text-sm font-bold text-gray-700">{product.metaTitle}</p>
                  </div>
                )}
                {product.metaDescription && (
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Meta Description</p>
                    <p className="text-sm font-bold text-gray-700">{product.metaDescription}</p>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-6 py-8 border-y border-gray-100">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-green-50 text-green-600 rounded-2xl">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-gray-400">Quality</p>
                  <p className="text-sm font-bold text-gray-900">100% Fresh</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                  <Truck size={24} />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-gray-400">Delivery</p>
                  <p className="text-sm font-bold text-gray-900">Express</p>
                </div>
              </div>
            </div>

            {/* Delivery Estimate */}
            <div className="p-6 bg-white rounded-3xl border border-gray-100 shadow-soft">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
                    <Clock size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 leading-none mb-1">Estimated Delivery</p>
                    <p className="text-sm font-black text-gray-900">25 - 35 mins</p>
                  </div>
                </div>
                <button 
                  onClick={() => dispatch(toggleModal())}
                  className="text-xs font-bold text-orange-600 hover:underline"
                >
                  Change Location
                </button>
              </div>
              <div className="flex items-center space-x-2 text-xs font-medium text-gray-500">
                <MapPin size={12} className="text-gray-400" />
                <span>Delivering to <span className="text-gray-900 font-bold">{currentLocation}</span></span>
              </div>
            </div>

            {/* Quality Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-widest text-gray-400">Why Choose ServeNest?</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { icon: <ShieldCheck size={16} />, title: 'Hygienic Prep', desc: 'FSSAI certified kitchens' },
                  { icon: <Truck size={16} />, title: 'Fast Delivery', desc: 'Under 40 mins guarantee' },
                  { icon: <Star size={16} />, title: 'Top Rated', desc: 'Best in Bhubaneswar' },
                  { icon: <MessageSquare size={16} />, title: '24/7 Support', desc: 'Always here to help' }
                ].map((item, i) => (
                  <div key={i} className="flex items-start space-x-3 p-4 bg-white rounded-2xl border border-gray-50 shadow-sm">
                    <div className="text-orange-600 mt-0.5">{item.icon}</div>
                    <div>
                      <p className="text-xs font-black text-gray-900">{item.title}</p>
                      <p className="text-[10px] font-medium text-gray-400">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-6 pt-4">
              <div className="flex items-center bg-white border border-gray-100 rounded-2xl p-2 shadow-soft">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-12 h-12 flex items-center justify-center text-gray-400 hover:text-orange-600 transition-colors font-black text-xl"
                >
                  -
                </button>
                <span className="w-12 text-center font-black text-lg">{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-12 h-12 flex items-center justify-center text-gray-400 hover:text-orange-600 transition-colors font-black text-xl"
                >
                  +
                </button>
              </div>
              
              <button 
                onClick={() => {
                  dispatch(addToCart({ ...product, quantity }));
                }}
                disabled={!product.isAvailable}
                className={`flex-1 py-5 rounded-3xl font-black text-lg shadow-xl transition-all flex items-center justify-center space-x-3 ${
                  product.isAvailable 
                  ? 'bg-gray-900 text-white hover:bg-orange-600 shadow-gray-200 hover:shadow-orange-200' 
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <ShoppingBag size={24} />
                <span>{product.isAvailable ? 'Add to Cart' : 'Out of Stock'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Relevant Dishes Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-32 space-y-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <h2 className="text-4xl font-black text-gray-900">Relevant <span className="text-orange-600">Dishes</span></h2>
              <Link to="/menu" className="text-orange-600 font-black flex items-center space-x-2 hover:underline">
                <span>View All Menu</span>
                <ChevronRight size={20} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedProducts.map((item) => (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -10 }}
                  className="bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-soft group cursor-pointer"
                  onClick={() => {
                    navigate(`/product/${item.id}`);
                    window.scrollTo(0, 0);
                  }}
                >
                  <div className="aspect-[4/3] relative overflow-hidden">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-xl flex items-center space-x-1 shadow-sm">
                      <Star size={14} className="text-orange-500 fill-orange-500" />
                      <span className="text-xs font-black text-gray-900">{item.averageRating?.toFixed(1) || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                          {item.category}
                        </span>
                        <h3 className="text-xl font-black text-gray-900 mt-2 line-clamp-1">{item.name}</h3>
                      </div>
                      <p className="text-xl font-black text-orange-600">₹{item.price}</p>
                    </div>
                    <p className="text-gray-500 text-sm font-medium line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div className="mt-32 space-y-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <h2 className="text-4xl font-black text-gray-900">Customer Reviews</h2>
            <div className="flex items-center space-x-2 bg-white px-6 py-3 rounded-2xl border border-gray-100 shadow-soft">
              <Star size={20} className="text-orange-500 fill-orange-500" />
              <span className="text-xl font-black">{product.averageRating?.toFixed(1) || '0.0'}</span>
              <span className="text-gray-400 font-bold">({product.reviewCount || 0} reviews)</span>
            </div>
          </div>

          {/* Review Form */}
          {user ? (
            canReview.canReview ? (
              <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-soft space-y-8">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-orange-600 text-white rounded-2xl flex items-center justify-center font-black">
                    {user.name?.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-gray-900">Share your experience</h3>
                    <p className="text-gray-500 font-medium">Your feedback helps us improve!</p>
                  </div>
                </div>

                <form onSubmit={handleReviewSubmit} className="space-y-6">
                  <div className="space-y-3">
                    <p className="text-sm font-black uppercase tracking-widest text-gray-400">Rating</p>
                    <div className="flex items-center space-x-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                          className="transition-transform hover:scale-110"
                        >
                          <Star
                            size={32}
                            className={star <= reviewForm.rating ? 'text-orange-500 fill-orange-500' : 'text-gray-200'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="text-sm font-black uppercase tracking-widest text-gray-400">Comment</label>
                      <textarea
                        required
                        value={reviewForm.comment}
                        onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                        placeholder="What did you think about this dish?"
                        className="w-full p-6 bg-gray-50 border border-gray-100 rounded-3xl focus:ring-2 focus:ring-orange-600 focus:border-transparent outline-none min-h-[150px] font-medium"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-black uppercase tracking-widest text-gray-400">Suggestions (Optional)</label>
                      <textarea
                        value={reviewForm.suggestion}
                        onChange={(e) => setReviewForm({ ...reviewForm, suggestion: e.target.value })}
                        placeholder="Any suggestions for improvement?"
                        className="w-full p-6 bg-gray-50 border border-gray-100 rounded-3xl focus:ring-2 focus:ring-orange-600 focus:border-transparent outline-none min-h-[150px] font-medium"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="bg-gray-900 text-white px-12 py-4 rounded-2xl font-black text-lg hover:bg-orange-600 transition-all shadow-xl shadow-gray-200 hover:shadow-orange-200 disabled:opacity-50"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-soft text-center space-y-4">
                <div className="w-16 h-16 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mx-auto">
                  <MessageSquare size={32} />
                </div>
                <h3 className="text-xl font-black text-gray-900">Review Eligibility</h3>
                <p className="text-gray-500 font-medium max-w-md mx-auto">
                  {canReview.message || 'You can only review products that you have ordered and have been successfully delivered.'}
                </p>
                <button 
                  onClick={() => navigate('/menu')}
                  className="text-orange-600 font-black hover:underline"
                >
                  Order this dish now
                </button>
              </div>
            )
          ) : (
            <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-soft text-center">
              <p className="text-gray-500 font-bold">Please <Link to="/login" className="text-orange-600 hover:underline">login</Link> to leave a review.</p>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-8">
            {product.reviews?.length === 0 ? (
              <div className="md:col-span-2 py-20 text-center bg-white rounded-[3rem] border border-gray-100 shadow-soft">
                <MessageSquare size={48} className="mx-auto text-gray-200 mb-4" />
                <p className="text-gray-400 font-bold text-lg">No reviews yet. Be the first to review!</p>
              </div>
            ) : (
              product.reviews?.map((review: any) => (
                <div key={review.id} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-soft space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center font-black">
                        {review.user?.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-black text-gray-900">{review.user?.name}</p>
                        <p className="text-xs font-bold text-gray-400">{new Date(review.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star key={star} size={14} className={star <= review.rating ? 'text-orange-500 fill-orange-500' : 'text-gray-200'} />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-600 font-medium leading-relaxed">{review.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
