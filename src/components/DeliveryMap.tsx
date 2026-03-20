import React, { useEffect, useState, useCallback } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { Truck, MapPin, Navigation } from 'lucide-react';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import io from 'socket.io-client';

const socket = io();
const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== '';

interface DeliveryMapProps {
  orders: any[];
}

const MapContent = ({ orders }: DeliveryMapProps) => {
  const map = useMap();
  const { user } = useSelector((state: RootState) => state.auth);
  const [userLocation, setUserLocation] = useState<google.maps.LatLngLiteral | null>(null);
  const [orderMarkers, setOrderMarkers] = useState<{ id: number; position: google.maps.LatLngLiteral; address: string }[]>([]);

  // Just get initial location for centering
  useEffect(() => {
    if (navigator.geolocation && !userLocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(pos);
          if (map) map.panTo(pos);
        },
        (error) => console.error('Error getting initial position:', error)
      );
    }
  }, [map, userLocation]);

  // Listen for location updates from socket to update own marker if needed
  // (Optional, since we are the ones sending it, but good for sync)
  useEffect(() => {
    const handleUpdate = (data: any) => {
      if (data.userId === user?.id) {
        setUserLocation({ lat: data.lat, lng: data.lng });
      }
    };
    socket.on('locationUpdate', handleUpdate);
    return () => {
      socket.off('locationUpdate', handleUpdate);
    };
  }, [user]);

  // Geocode order addresses
  useEffect(() => {
    if (!orders.length) return;

    const geocoder = new google.maps.Geocoder();
    const newMarkers: { id: number; position: google.maps.LatLngLiteral; address: string }[] = [];

    const geocodePromises = orders.map(order => {
      return new Promise<void>((resolve) => {
        geocoder.geocode({ address: order.address }, (results, status) => {
          if (status === 'OK' && results?.[0]?.geometry?.location) {
            newMarkers.push({
              id: order.id,
              position: {
                lat: results[0].geometry.location.lat(),
                lng: results[0].geometry.location.lng()
              },
              address: order.address
            });
          }
          resolve();
        });
      });
    });

    Promise.all(geocodePromises).then(() => {
      setOrderMarkers(newMarkers);
    });
  }, [orders]);

  return (
    <>
      {userLocation && (
        <AdvancedMarker position={userLocation} title="Your Location">
          <div className="bg-blue-600 p-2 rounded-full shadow-lg border-2 border-white">
            <Truck size={20} className="text-white" />
          </div>
        </AdvancedMarker>
      )}

      {orderMarkers.map((marker) => (
        <AdvancedMarker key={marker.id} position={marker.position} title={`Order #${marker.id}`}>
          <Pin background="#EA4335" glyphColor="#fff" borderColor="#B31412" />
        </AdvancedMarker>
      ))}
    </>
  );
};

const DeliveryMap = ({ orders }: DeliveryMapProps) => {
  if (!hasValidKey) {
    return (
      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-soft text-center">
        <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4 text-orange-600">
          <MapPin size={32} />
        </div>
        <h3 className="text-xl font-black text-gray-900 mb-2">Google Maps API Key Required</h3>
        <p className="text-gray-500 font-medium mb-6 max-w-md mx-auto">
          To view the real-time delivery map, please add your Google Maps Platform API key in the settings.
        </p>
        <div className="text-left bg-gray-50 p-6 rounded-2xl text-sm space-y-3">
          <p><strong>Step 1:</strong> <a href="https://console.cloud.google.com/google/maps-apis/credentials" target="_blank" rel="noopener" className="text-orange-600 hover:underline">Get an API Key</a></p>
          <p><strong>Step 2:</strong> Add your key as a secret in AI Studio:</p>
          <ul className="list-disc list-inside space-y-1 text-gray-600">
            <li>Open <strong>Settings</strong> (⚙️ gear icon)</li>
            <li>Select <strong>Secrets</strong></li>
            <li>Add <code>GOOGLE_MAPS_PLATFORM_KEY</code></li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-soft overflow-hidden h-[400px] relative">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={{ lat: 20.2961, lng: 85.8245 }} // Bhubaneswar center
          defaultZoom={13}
          mapId="DELIVERY_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
          disableDefaultUI={true}
          zoomControl={true}
        >
          <MapContent orders={orders} />
        </Map>
      </APIProvider>
      
      <div className="absolute top-4 left-4 z-10">
        <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-soft border border-gray-100 flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-bold text-gray-900">Live Tracking Active</span>
        </div>
      </div>
    </div>
  );
};

export default DeliveryMap;
