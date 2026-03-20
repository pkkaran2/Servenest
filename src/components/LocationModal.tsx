import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, X, Navigation, Search, CheckCircle } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { setLocation, setModalOpen } from '../redux/slices/locationSlice';

const LocationModal = () => {
  const { isModalOpen, currentLocation, availableLocations } = useSelector((state: RootState) => state.location);
  const dispatch = useDispatch();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDetecting, setIsDetecting] = useState(false);

  const filteredLocations = availableLocations.filter(loc => 
    loc.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDetectLocation = () => {
    setIsDetecting(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await response.json();
            
            let locationName = 'Unknown Location';
            if (data && data.address) {
                const city = data.address.city || data.address.town || data.address.village || '';
                const neighborhood = data.address.neighbourhood || data.address.suburb || '';
                locationName = neighborhood ? `${neighborhood}, ${city}` : city || data.display_name;
            }
            
            dispatch(setLocation(locationName));
            dispatch(setModalOpen(false));
          } catch (error) {
            console.error('Error fetching location details:', error);
            alert('Could not determine address from coordinates. Please enter manually.');
          } finally {
            setIsDetecting(false);
          }
        },
        (error) => {
          console.error('Error detecting location:', error);
          setIsDetecting(false);
          alert('Could not detect your location. Please check your browser permissions or select manually.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
      setIsDetecting(false);
    }
  };

  return (
    <AnimatePresence>
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch(setModalOpen(false))}
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
          >
            <div className="p-8">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-black text-gray-900 leading-none mb-2">Select Location</h2>
                  <p className="text-sm font-medium text-gray-400">Choose your delivery area in Bhubaneswar</p>
                </div>
                <button 
                  onClick={() => dispatch(setModalOpen(false))}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Search */}
              <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input 
                  type="text" 
                  placeholder="Search your area..." 
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-orange-500/20 transition-all text-sm font-medium"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Detect Location Button */}
              <button 
                onClick={handleDetectLocation}
                disabled={isDetecting}
                className="w-full flex items-center justify-center space-x-3 py-4 bg-orange-50 text-orange-600 rounded-2xl font-black text-sm hover:bg-orange-100 transition-all mb-8 border border-orange-100"
              >
                {isDetecting ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  >
                    <Navigation size={18} />
                  </motion.div>
                ) : (
                  <Navigation size={18} />
                )}
                <span>{isDetecting ? 'Detecting Location...' : 'Use Current Location'}</span>
              </button>

              {/* Location List */}
              <div className="space-y-2 max-h-64 overflow-y-auto pr-2 no-scrollbar">
                {filteredLocations.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => {
                      dispatch(setLocation(loc));
                      dispatch(setModalOpen(false));
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all group ${
                      currentLocation === loc 
                      ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' 
                      : 'hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <MapPin size={18} className={currentLocation === loc ? 'text-white' : 'text-gray-400 group-hover:text-orange-500'} />
                      <span className="text-sm font-bold">{loc}</span>
                    </div>
                    {currentLocation === loc && <CheckCircle size={18} />}
                  </button>
                ))}
                
                {filteredLocations.length === 0 && searchTerm.trim() !== '' && (
                  <button
                    onClick={() => {
                      dispatch(setLocation(searchTerm.trim()));
                      dispatch(setModalOpen(false));
                    }}
                    className="w-full flex items-center justify-between p-4 rounded-2xl transition-all hover:bg-orange-50 text-orange-600 border border-orange-100 border-dashed"
                  >
                    <div className="flex items-center space-x-3">
                      <MapPin size={18} />
                      <span className="text-sm font-bold">Use "{searchTerm.trim()}"</span>
                    </div>
                  </button>
                )}

                {filteredLocations.length === 0 && searchTerm.trim() === '' && (
                  <div className="text-center py-8">
                    <p className="text-gray-400 font-medium">No areas found matching your search.</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default LocationModal;
