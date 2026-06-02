/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Ride } from '../types.js';
import { BASE_SUPABASE_URL, AUTH_HEADERS } from '../constants.js';
import { Phone, MapPin, Navigation, Compass, CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';

interface ActiveJobProps {
  ride: Ride | null;
  onOpenScanner: (bookingId: string) => void;
  onReachDestination: (bookingId: string) => void;
  language: 'en' | 'hi';
}

export default function ActiveJob({
  ride,
  onOpenScanner,
  onReachDestination,
  language
}: ActiveJobProps) {
  const isHi = language === 'hi';
  const [customerPhone, setCustomerPhone] = useState('9999999999');
  const [isLoadingPhone, setIsLoadingPhone] = useState(false);

  useEffect(() => {
    if (!ride) return;

    const fetchCustomerProfile = async () => {
      setIsLoadingPhone(true);
      try {
        const uRes = await fetch(
          `${BASE_SUPABASE_URL}/users_profiles?name=eq.${encodeURIComponent(ride.user_name)}`,
          { headers: AUTH_HEADERS }
        );
        if (uRes.ok) {
          const uData = await uRes.json();
          if (uData && uData.length > 0) {
            setCustomerPhone(uData[0].phone || '9999999999');
          }
        }
      } catch (err) {
        console.warn('Could not retrieve user phone number profiles:', err);
      } finally {
        setIsLoadingPhone(false);
      }
    };

    fetchCustomerProfile();
  }, [ride]);

  if (!ride) {
    return (
      <div className="bg-dark-card border border-dark-border rounded-2xl p-8 text-center max-w-sm mx-auto select-none
        html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border">
        <Compass size={40} className="text-dark-muted html-[data-theme='light']:text-light-muted mx-auto mb-3 animate-[spin_5s_linear_infinite]" />
        <p className="text-sm font-bold text-dark-text html-[data-theme='light']:text-light-text mb-1">
          {isHi ? 'कोई सक्रिय टास्क लॉग नहीं है' : 'No Active Job Locked'}
        </p>
        <p className="text-xs text-dark-muted html-[data-theme='light']:text-light-muted">
          {isHi 
            ? 'City radar से लाइव बुक करने के लिए कृपया होम स्क्रीन पर जाएं।' 
            : 'Explore live jobs radar, accept a trip, and track its locked status here.'}
        </p>
      </div>
    );
  }

  // category parsing
  const cleanDrop = ride.drop_location.replace(/🚖 |📦 |🍔 |💊 |\[.*?\] /g, '').trim();

  const isAccepted = ride.status === 'Accepted'; // Waiting for driver to scan QR is started with client boarding
  const isStarted = ride.status === 'Started';   // En-route to drop point

  return (
    <div className="bg-dark-card border-2 border-dashed border-brand rounded-2xl p-5 shadow-xl max-w-md mx-auto relative overflow-hidden select-none
      html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border transition-all">
      
      {/* Decorative pulse glow tag */}
      <span className="absolute top-0 right-0 py-1.5 px-3 bg-brand/15 text-brand uppercase font-mono font-bold text-[9px] rounded-bl-xl tracking-wider flex items-center gap-1">
        <span className="w-2 h-2 bg-brand rounded-full animate-ping" />
        <span>TRACKING ACTIVE</span>
      </span>

      {/* Primary Header */}
      <div className="mb-4">
        <h3 className="text-base font-black font-display text-brand tracking-wide uppercase flex items-center gap-1.5">
          {isAccepted 
            ? (isHi ? '🚀 कार्य आवंटित (सवारी स्वीकृत)' : '🚀 JOB ALLOCATED') 
            : (isHi ? '🛣️ सक्रिय इन-ट्रांजिट यात्रा' : '🛣️ RIDE IN TRANSIT')}
        </h3>
        <p className="text-[10px] font-mono text-dark-muted html-[data-theme='light']:text-light-muted font-bold mt-0.5">
          BOOKING TICKET REF ID: BK-{ride.id.toUpperCase()}
        </p>
      </div>

      {/* Details layout */}
      <div className="space-y-4 border-t border-b border-dark-border html-[data-theme='light']:border-light-border py-4 my-4">
        
        {/* client Name */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-dark-muted html-[data-theme='light']:text-light-muted block font-mono">
              {isHi ? 'यात्री का नाम:' : 'Customer Name'}
            </span>
            <span className="text-dark-text html-[data-theme='light']:text-light-text font-bold text-sm">
              {ride.user_name}
            </span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-dark-muted html-[data-theme='light']:text-light-muted block font-mono">
              {isHi ? 'किराया संग्रह:' : 'Cash Collection'}
            </span>
            <span className="text-sm font-extrabold text-brand font-mono">
              {ride.fare}
            </span>
          </div>
        </div>

        {/* Address layouts */}
        <div className="space-y-3.5 text-xs">
          {isAccepted ? (
            <div>
              <span className="text-[10px] uppercase font-bold text-dark-muted html-[data-theme='light']:text-light-muted font-mono flex items-center gap-1 mb-1">
                <MapPin size={12} className="text-brand" />
                {isHi ? 'पिकअप स्थान (क्लाइंट की प्रतीक्षा):' : 'Pickup Point (Head to Location)'}
              </span>
              <p className="bg-dark-input html-[data-theme='light']:bg-light-input border border-dark-border html-[data-theme='light']:border-light-border rounded-xl p-3 text-dark-text html-[data-theme='light']:text-light-text font-semibold select-all">
                {ride.pickup_location}
              </p>
            </div>
          ) : (
            <div>
              <span className="text-[10px] uppercase font-bold text-dark-muted html-[data-theme='light']:text-light-muted font-mono flex items-center gap-1 mb-1">
                <MapPin size={12} className="text-brand" />
                {isHi ? 'गंतव्य ड्रॉप पता:' : 'Destination Drop Target'}
              </span>
              <p className="bg-dark-input html-[data-theme='light']:bg-light-input border border-dark-border html-[data-theme='light']:border-light-border rounded-xl p-3 text-dark-text html-[data-theme='light']:text-light-text font-semibold select-all">
                {cleanDrop}
              </p>
            </div>
          )}
        </div>

        {/* Call and Route Nav Controls Row */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          {/* Audio voice Client */}
          <a
            href={isLoadingPhone ? '#' : `tel:${customerPhone}`}
            className="flex items-center justify-center gap-2 bg-white hover:bg-neutral-100 text-black py-3 rounded-xl font-bold font-display text-xs uppercase tracking-wider shadow-sm transition-all text-center"
          >
            {isLoadingPhone ? (
              <Loader2 size={14} className="animate-spin text-black" />
            ) : (
              <Phone size={14} className="text-black" />
            )}
            <span>{isHi ? '📞 ग्राहक को कॉल करें' : '📞 Call Client'}</span>
          </a>

          {/* Maps Geonav Routing direction */}
          <a
            href={`http://maps.google.com/?q=${encodeURIComponent(isAccepted ? ride.pickup_location : cleanDrop)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold font-display text-xs uppercase tracking-wider shadow-sm transition-all text-center"
          >
            <Navigation size={14} />
            <span>{isHi ? '🗺️ दिशा मार्ग देखें' : '🗺️ Navigate Route'}</span>
          </a>
        </div>
      </div>

      {/* Core CTA Actions */}
      <div className="pt-2">
        {isAccepted && (
          <button
            onClick={() => onOpenScanner(ride.id)}
            className="w-full bg-amber-500 hover:bg-amber-600 text-black py-4 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
          >
            <ShieldCheck size={16} />
            <span>{isHi ? '📷 बोर्डिंग के लिए क्यूआर स्कैन करें' : '📷 SCAN PASSPORT TICKETS QR'}</span>
          </button>
        )}

        {isStarted && (
          <button
            onClick={() => onReachDestination(ride.id)}
            className="w-full bg-brand hover:bg-brand-hover text-black py-4 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
          >
            <CheckCircle2 size={16} />
            <span>{isHi ? '📍 गंतव्य स्थान पर पहुंच गए' : '📍 REACHED DESTINATION TARGET'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
