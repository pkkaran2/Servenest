import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Utensils, Plus, Search, Filter, Edit2, Trash2, Loader2, X, Save, DollarSign, Tag, Image as ImageIcon, Eye, Star, Globe, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const Products = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const [newImageUrl, setNewImageUrl] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProduct = async (productId: number, updateData: any) => {
    setUpdateLoading(true);
    try {
      await api.put(`/products/${productId}`, updateData);
      setProducts(products.map(p => p.id === productId ? { ...p, ...updateData } : p));
      setEditingProduct(null);
      alert('Product updated successfully!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update product');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleCreateProduct = async (productData: any) => {
    setUpdateLoading(true);
    try {
      const { data } = await api.post('/products', productData);
      setProducts([...products, data]);
      setIsAdding(false);
      setEditingProduct(null);
      alert('Product created successfully!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create product');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${productId}`);
        setProducts(products.filter(p => p.id !== productId));
        alert('Product deleted successfully!');
      } catch (error: any) {
        alert(error.response?.data?.message || 'Failed to delete product');
      }
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-2 leading-none">Product Catalog</h1>
          <p className="text-gray-500 font-medium">Manage your menu items, pricing, SEO, and analytics.</p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search by name or category..." 
              className="pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-orange-500/10 w-full lg:w-80 shadow-soft"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => {
              setIsAdding(true);
              setEditingProduct({
                name: '',
                price: 0,
                category: 'Main Course',
                description: '',
                image: '',
                images: [],
                isAvailable: true,
                metaTitle: '',
                metaDescription: ''
              });
            }}
            className="bg-orange-600 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-orange-200 flex items-center justify-center space-x-2 hover:bg-orange-700 transition-all"
          >
            <Plus size={20} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <div key={i} className="h-80 bg-white rounded-[2.5rem] border border-gray-100 animate-pulse"></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredProducts.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-soft relative overflow-hidden group hover:border-orange-200 transition-all"
            >
              <div className="relative h-48 mb-6 rounded-[1.5rem] overflow-hidden">
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 right-4 flex space-x-2">
                  <button 
                    onClick={() => setEditingProduct(product)}
                    className="p-2.5 bg-white/90 backdrop-blur-sm text-gray-600 rounded-xl hover:bg-orange-600 hover:text-white transition-all shadow-lg"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDeleteProduct(product.id)}
                    className="p-2.5 bg-white/90 backdrop-blur-sm text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-lg"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="absolute bottom-4 left-4 flex gap-2">
                  <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest text-orange-600 shadow-sm">
                    {product.category}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-black text-gray-900 leading-tight line-clamp-1">{product.name}</h3>
                  <p className="text-xl font-black text-orange-600">₹{product.price}</p>
                </div>
                
                <div className="flex items-center space-x-4 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  <div className="flex items-center space-x-1">
                    <Eye size={12} className="text-blue-500" />
                    <span>{product.impressions || 0} Views</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star size={12} className="text-yellow-500" />
                    <span>{product.averageRating?.toFixed(1) || 0} ({product.reviewCount || 0})</span>
                  </div>
                </div>

                <p className="text-sm font-medium text-gray-400 line-clamp-2 leading-relaxed">{product.description}</p>
                
                <div className="pt-4 flex items-center justify-between border-t border-gray-50">
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${product.isAvailable ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                      {product.isAvailable ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </div>
                  <Link to={`/product/${product.id}`} className="text-xs font-black text-gray-400 hover:text-orange-600 transition-colors uppercase tracking-widest">
                    View Details
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Edit Product Modal */}
      <AnimatePresence>
        {editingProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-4xl rounded-[3rem] p-10 shadow-2xl relative max-h-[90vh] overflow-y-auto"
            >
              <button onClick={() => { setEditingProduct(null); setIsAdding(false); }} className="absolute top-8 right-8 p-2 text-gray-400 hover:bg-gray-50 rounded-xl transition-colors">
                <X size={24} />
              </button>

              <h2 className="text-3xl font-black text-gray-900 mb-8">{isAdding ? 'Add New Product' : 'Edit Product Details'}</h2>
              
              <div className="grid md:grid-cols-2 gap-12">
                {/* Basic Info */}
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-widest text-orange-600 flex items-center">
                      <Utensils size={16} className="mr-2" />
                      General Information
                    </h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Product Name</label>
                        <input 
                          type="text" 
                          className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                          value={editingProduct.name}
                          onChange={e => setEditingProduct({...editingProduct, name: e.target.value})}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Category</label>
                          <input 
                            type="text" 
                            className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                            value={editingProduct.category}
                            onChange={e => setEditingProduct({...editingProduct, category: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Price (₹)</label>
                          <input 
                            type="number" 
                            className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                            value={editingProduct.price}
                            onChange={e => setEditingProduct({...editingProduct, price: Number(e.target.value)})}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Description</label>
                        <textarea 
                          className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20 min-h-[100px]"
                          value={editingProduct.description}
                          onChange={e => setEditingProduct({...editingProduct, description: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-widest text-orange-600 flex items-center">
                      <ImageIcon size={16} className="mr-2" />
                      Media Assets
                    </h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Primary Image URL</label>
                          <label className="cursor-pointer bg-orange-50 text-orange-600 px-4 py-2 rounded-xl text-xs font-black hover:bg-orange-100 transition-all border border-orange-100">
                            <input 
                              type="file" 
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    setEditingProduct({...editingProduct, image: reader.result as string});
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                            Upload
                          </label>
                        </div>
                        <input 
                          type="text" 
                          className="w-full bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                          value={editingProduct.image}
                          onChange={e => setEditingProduct({...editingProduct, image: e.target.value})}
                        />
                      </div>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Additional Images</label>
                          <label className="cursor-pointer bg-orange-50 text-orange-600 px-4 py-2 rounded-xl text-xs font-black hover:bg-orange-100 transition-all border border-orange-100">
                            <input 
                              type="file" 
                              multiple 
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const files = Array.from(e.target.files || []) as File[];
                                const base64Promises = files.map(file => {
                                  return new Promise<string>((resolve) => {
                                    const reader = new FileReader();
                                    reader.onloadend = () => resolve(reader.result as string);
                                    reader.readAsDataURL(file);
                                  });
                                });
                                const base64Images = await Promise.all(base64Promises);
                                setEditingProduct({
                                  ...editingProduct,
                                  images: [...(editingProduct.images || []), ...base64Images]
                                });
                              }}
                            />
                            Upload Images
                          </label>
                        </div>
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="Paste image URL..."
                            className="flex-1 bg-gray-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                            value={newImageUrl}
                            onChange={e => setNewImageUrl(e.target.value)}
                          />
                          <button 
                            onClick={() => {
                              if (newImageUrl.trim()) {
                                setEditingProduct({
                                  ...editingProduct, 
                                  images: [...(editingProduct.images || []), newImageUrl.trim()]
                                });
                                setNewImageUrl('');
                              }
                            }}
                            className="bg-orange-600 text-white px-6 rounded-2xl font-bold hover:bg-orange-700 transition-all"
                          >
                            Add
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4">
                          {(editingProduct.images || []).map((img: string, idx: number) => (
                            <div key={idx} className="relative group aspect-square rounded-2xl overflow-hidden border border-gray-100">
                              <img src={img} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              <button 
                                onClick={() => {
                                  const newImages = [...editingProduct.images];
                                  newImages.splice(idx, 1);
                                  setEditingProduct({...editingProduct, images: newImages});
                                }}
                                className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SEO & Settings */}
                <div className="space-y-8">
                  <div className="space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-widest text-orange-600 flex items-center">
                      <Globe size={16} className="mr-2" />
                      SEO Optimization
                    </h3>
                    <div className="space-y-4 p-6 bg-gray-50 rounded-[2rem]">
                      {/* Google Search Preview */}
                      <div className="mb-6 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Google Search Preview</p>
                        <div className="space-y-1">
                          <h4 className="text-[#1a0dab] text-xl font-medium hover:underline cursor-pointer truncate">
                            {editingProduct.metaTitle || editingProduct.name || 'Product Title'} | ServeNest
                          </h4>
                          <p className="text-[#006621] text-sm truncate">
                            {window.location.origin}/product/{editingProduct.id || 'id'}
                          </p>
                          <p className="text-[#545454] text-sm line-clamp-2 leading-relaxed">
                            {editingProduct.metaDescription || editingProduct.description || 'No description provided. Add a meta description to improve your search engine ranking.'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Meta Title</label>
                        <input 
                          type="text" 
                          placeholder="SEO friendly title..."
                          className="w-full bg-white border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20"
                          value={editingProduct.metaTitle || ''}
                          onChange={e => setEditingProduct({...editingProduct, metaTitle: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Meta Description</label>
                        <textarea 
                          placeholder="Brief description for search engines..."
                          className="w-full bg-white border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-2 focus:ring-orange-500/20 min-h-[100px]"
                          value={editingProduct.metaDescription || ''}
                          onChange={e => setEditingProduct({...editingProduct, metaDescription: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-widest text-orange-600 flex items-center">
                      <Shield size={16} className="mr-2" />
                      Availability
                    </h3>
                    <div className="flex items-center space-x-3 p-6 bg-gray-50 rounded-[2rem]">
                      <button 
                        onClick={() => setEditingProduct({...editingProduct, isAvailable: !editingProduct.isAvailable})}
                        className={`w-14 h-7 rounded-full transition-all relative ${editingProduct.isAvailable ? 'bg-green-600' : 'bg-red-600'}`}
                      >
                        <motion.div 
                          animate={{ x: editingProduct.isAvailable ? 30 : 4 }}
                          className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-sm"
                        />
                      </button>
                      <span className="text-sm font-bold text-gray-700">
                        {editingProduct.isAvailable ? 'Product is visible and orderable' : 'Product is hidden from menu'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-12 flex gap-4">
                <button 
                  onClick={() => isAdding ? handleCreateProduct(editingProduct) : handleUpdateProduct(editingProduct.id, editingProduct)}
                  disabled={updateLoading}
                  className="flex-1 bg-gray-900 text-white py-5 rounded-3xl font-bold hover:bg-orange-600 transition-all shadow-xl flex items-center justify-center space-x-2"
                >
                  {updateLoading ? <Loader2 className="animate-spin" size={24} /> : (
                    <>
                      <Save size={24} />
                      <span>{isAdding ? 'Create Product' : 'Update Product'}</span>
                    </>
                  )}
                </button>
                <button 
                  onClick={() => { setEditingProduct(null); setIsAdding(false); }}
                  className="flex-1 bg-gray-100 text-gray-600 py-5 rounded-3xl font-bold hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Products;
