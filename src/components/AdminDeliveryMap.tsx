import React, { useEffect, useState } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap } from '@vis.gl/react-google-maps';
import { Truck, MapPin, User } from 'lucide-react';
import io from 'socket.io-client';

const socket = io();
const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== '';

interface AdminDeliveryMapProps {
  activeOrders: any[];
}

const MapContent = ({ activeOrders }: AdminDeliveryMapProps) => {
  const map = useMap();
  const [partnerLocations, setPartnerLocations] = useState<Record<number, { lat: number; lng: number; userName: string }>>({});
  const [orderMarkers, setOrderMarkers] = useState<{ id: number; position: google.maps.LatLngLiteral; address: string }[]>([]);

  useEffect(() => {
    socket.emit('joinAdmin');

    socket.on('locationUpdate', (data: { userId: number; lat: number; lng: number; userName: string }) => {
      setPartnerLocations(prev => ({
        ...prev,
        [data.userId]: { lat: data.lat, lng: data.lng, userName: data.userName }
      }));
    });

    return () => {
      socket.off('locationUpdate');
    };
  }, []);

  // Geocode order addresses
  useEffect(() => {
    if (!activeOrders.length) return;

    const geocoder = new google.maps.Geocoder();
    const newMarkers: { id: number; position: google.maps.LatLngLiteral; address: string }[] = [];

    const geocodePromises = activeOrders.map(order => {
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
  }, [activeOrders]);

  return (
    <>
      {(Object.values(partnerLocations) as any[]).map((loc, index) => (
        <AdvancedMarker key={index} position={{ lat: loc.lat, lng: loc.lng }} title={loc.userName}>
          <div className="bg-orange-600 p-2 rounded-full shadow-lg border-2 border-white">
            <Truck size={20} className="text-white" />
          </div>
        </AdvancedMarker>
      ))}

      {orderMarkers.map((marker) => (
        <AdvancedMarker key={marker.id} position={marker.position} title={`Order #${marker.id}`}>
          <Pin background="#EA4335" glyphColor="#fff" borderColor="#B31412" />
        </AdvancedMarker>
      ))}
    </>
  );
};

const AdminDeliveryMap = ({ activeOrders }: AdminDeliveryMapProps) => {
  if (!hasValidKey) {
    return (
      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-soft text-center">
        <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4 text-orange-600">
          <MapPin size={32} />
        </div>
        <h3 className="text-xl font-black text-gray-900 mb-2">Google Maps API Key Required</h3>
        <p className="text-gray-500 font-medium mb-6 max-w-md mx-auto">
          To view the live delivery tracking map, please add your Google Maps Platform API key in the settings.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-soft overflow-hidden h-[500px] relative">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={{ lat: 20.2961, lng: 85.8245 }} // Bhubaneswar center
          defaultZoom={12}
          mapId="ADMIN_DELIVERY_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
          disableDefaultUI={true}
          zoomControl={true}
        >
          <MapContent activeOrders={activeOrders} />
        </Map>
      </APIProvider>
      
      <div className="absolute top-4 left-4 z-10">
        <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-soft border border-gray-100 flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-bold text-gray-900">Live Admin Tracking</span>
        </div>
      </div>
    </div>
  );
};

export default AdminDeliveryMap;
