import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import io from 'socket.io-client';
import { Navigation, Shield, ShieldAlert, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const socket = io();

const LocationTracker = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [isTracking, setIsTracking] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let watchId: number | null = null;

    if (isTracking && navigator.geolocation && user) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const data = {
            userId: user.id,
            userName: user.name,
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            timestamp: new Date()
          };
          
          socket.emit('updateLocation', data);
          
          // Also update via API for persistence
          api.post('/orders/update-location', { lat: data.lat, lng: data.lng })
            .catch(err => console.error('Failed to update location via API:', err));

          setLastUpdate(new Date());
          setError(null);
        },
        (err) => {
          console.error('Location tracking error:', err);
          setError(err.message);
          setIsTracking(false);
          toast.error('Location tracking failed: ' + err.message);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }

    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isTracking, user]);

  const toggleTracking = () => {
    if (!isTracking) {
      if (!navigator.geolocation) {
        toast.error('Geolocation is not supported by your browser');
        return;
      }
      setIsTracking(true);
      toast.success('Live location tracking started');
    } else {
      setIsTracking(false);
      toast.success('Live location tracking stopped');
    }
  };

  return (
    <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-soft mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
            isTracking ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
          }`}>
            <Navigation size={24} className={isTracking ? 'animate-pulse' : ''} />
          </div>
          <div>
            <h3 className="text-lg font-black text-gray-900">Live Location Tracking</h3>
            <p className="text-sm font-medium text-gray-500">
              {isTracking 
                ? 'Your location is being shared with the system' 
                : 'Tracking is currently inactive'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {lastUpdate && isTracking && (
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Last Update</p>
              <p className="text-xs font-bold text-gray-900">{lastUpdate.toLocaleTimeString()}</p>
            </div>
          )}
          
          <button
            onClick={toggleTracking}
            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center space-x-2 ${
              isTracking 
                ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                : 'bg-green-600 text-white hover:bg-green-700 shadow-lg shadow-green-100'
            }`}
          >
            {isTracking ? (
              <>
                <ShieldAlert size={18} />
                <span>Stop Tracking</span>
              </>
            ) : (
              <>
                <Shield size={18} />
                <span>Start Tracking</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 rounded-xl flex items-center space-x-2 text-red-600 text-xs font-bold">
          <ShieldAlert size={14} />
          <span>Error: {error}</span>
        </div>
      )}

      {isTracking && (
        <div className="mt-4 flex items-center space-x-2 text-green-600 text-xs font-bold">
          <CheckCircle2 size={14} />
          <span>Live updates active</span>
        </div>
      )}
    </div>
  );
};

export default LocationTracker;
