import React, { useEffect, useState, useRef } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap } from '@vis.gl/react-google-maps';
import { Truck, MapPin, Navigation } from 'lucide-react';
import io from 'socket.io-client';

const socket = io();
const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== '';

interface TrackingMapProps {
  orderId: string;
  customerAddress: string;
  deliveryPartnerLocation?: { lat: number; lng: number } | null;
  status: string;
}

const MapContent = ({ orderId, customerAddress, deliveryPartnerLocation, status }: TrackingMapProps) => {
  const map = useMap();
  const [partnerPos, setPartnerPos] = useState<{ lat: number; lng: number } | null>(deliveryPartnerLocation || null);
  const [customerPos, setCustomerPos] = useState<{ lat: number; lng: number } | null>(null);
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  // Geocode customer address
  useEffect(() => {
    if (!customerAddress) return;

    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address: customerAddress }, (results, status) => {
      if (status === 'OK' && results?.[0]?.geometry?.location) {
        const pos = {
          lat: results[0].geometry.location.lat(),
          lng: results[0].geometry.location.lng()
        };
        setCustomerPos(pos);
      }
    });
  }, [customerAddress]);

  // Listen for location updates
  useEffect(() => {
    const handleUpdate = (data: any) => {
      if (data.orderId.toString() === orderId.toString()) {
        setPartnerPos({ lat: data.lat, lng: data.lng });
      }
    };

    socket.on('locationUpdate', handleUpdate);
    return () => {
      socket.off('locationUpdate', handleUpdate);
    };
  }, [orderId]);

  // Fit bounds when both positions are available
  useEffect(() => {
    if (map && customerPos && partnerPos && isFirstLoad) {
      const bounds = new google.maps.LatLngBounds();
      bounds.extend(customerPos);
      bounds.extend(partnerPos);
      map.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 });
      setIsFirstLoad(false);
    } else if (map && customerPos && !partnerPos && isFirstLoad) {
      map.setCenter(customerPos);
      map.setZoom(15);
      setIsFirstLoad(false);
    }
  }, [map, customerPos, partnerPos, isFirstLoad]);

  // Smoothly pan to partner position when it updates
  useEffect(() => {
    if (map && partnerPos && !isFirstLoad) {
      // Only pan if it's out for delivery
      if (status === 'out_for_delivery') {
        map.panTo(partnerPos);
      }
    }
  }, [map, partnerPos, isFirstLoad, status]);

  return (
    <>
      {customerPos && (
        <AdvancedMarker position={customerPos} title="Delivery Address">
          <div className="bg-orange-600 p-2 rounded-full shadow-lg border-2 border-white">
            <MapPin size={20} className="text-white" />
          </div>
        </AdvancedMarker>
      )}

      {partnerPos && status === 'out_for_delivery' && (
        <AdvancedMarker position={partnerPos} title="Delivery Partner">
          <div className="bg-blue-600 p-2 rounded-full shadow-lg border-2 border-white transition-all duration-500">
            <Truck size={20} className="text-white" />
          </div>
        </AdvancedMarker>
      )}
    </>
  );
};

const TrackingMap = (props: TrackingMapProps) => {
  if (!hasValidKey) {
    return (
      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-soft text-center h-[300px] flex flex-col justify-center">
        <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4 text-orange-600">
          <MapPin size={24} />
        </div>
        <h3 className="text-lg font-black text-gray-900 mb-1">Map View Unavailable</h3>
        <p className="text-xs font-medium text-gray-500 max-w-xs mx-auto">
          Google Maps API key is required to see real-time delivery tracking.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-soft overflow-hidden h-[350px] relative">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={{ lat: 20.2961, lng: 85.8245 }}
          defaultZoom={13}
          mapId="TRACKING_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
          disableDefaultUI={true}
          zoomControl={true}
        >
          <MapContent {...props} />
        </Map>
      </APIProvider>
      
      {props.status === 'out_for_delivery' && (
        <div className="absolute top-4 left-4 z-10">
          <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-soft border border-gray-100 flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Live Tracking</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackingMap;
