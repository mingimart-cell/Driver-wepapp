/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Ride } from '../types.js';
import { Navigation, Bike, ShoppingBag, PackageOpen, Pill, ChevronRight } from 'lucide-react';

interface LiveFeedProps {
  rides: Ride[];
  isDutyOn: boolean;
  onAccept: (bookingId: string) => void;
  language: 'en' | 'hi';
}

export default function LiveFeed({
  rides,
  isDutyOn,
  onAccept,
  language
}: LiveFeedProps) {
  const isHi = language === 'hi';

  if (!isDutyOn) {
    return (
      <div className="bg-dark-card border border-dark-border rounded-2xl p-8 text-center max-w-md mx-auto select-none
        html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border">
        <Navigation size={42} className="text-dark-muted html-[data-theme='light']:text-light-muted mx-auto mb-3 animate-pulse" />
        <p className="text-sm text-dark-muted html-[data-theme='light']:text-light-muted font-medium leading-relaxed">
          {isHi 
            ? 'लाइव फीड राडार देखने के लिए कृपया ऊपर हेडर से ड्यूटी ऑन करें।' 
            : "Please click 'Duty On' from the header to search available tasks on city radar."}
        </p>
      </div>
    );
  }

  if (rides.length === 0) {
    return (
      <div className="bg-dark-card border border-dark-border rounded-xl p-8 text-center max-w-sm mx-auto select-none
        html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border">
        <div className="relative w-12 h-12 mx-auto mb-3 flex items-center justify-center">
          <div className="absolute inset-0 border-4 border-brand/20 rounded-full animate-ping" />
          <div className="w-8 h-8 rounded-full bg-brand/10 border border-brand/30 flex items-center justify-center">
            <span className="w-2.5 h-2.5 bg-brand rounded-full animate-pulse" />
          </div>
        </div>
        <p className="text-sm text-dark-text html-[data-theme='light']:text-light-text font-bold">
          {isHi ? 'राडार स्कैनिंग चालू है...' : 'Scanning City Radar...'}
        </p>
        <p className="text-xs text-dark-muted html-[data-theme='light']:text-light-muted font-mono mt-1">
          {isHi ? 'नए कार्यों की प्रतीक्षा हो रही है 🔄' : 'Searching for jobs City Coordinates'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-md mx-auto">
      <h3 className="text-[11px] font-extrabold text-dark-muted html-[data-theme='light']:text-light-muted uppercase tracking-widest font-mono select-none">
        {isHi ? '📡 लाइव फीड राडार (उपलब्ध कार्य)' : '📡 Live Available Feed Radar'}
      </h3>

      <div className="space-y-3.5">
        {rides.map((ride) => {
          // Categorize based on drop location tags or patterns
          const isParcel = ride.drop_location.includes('[PARCEL]');
          const isFood = ride.drop_location.includes('[FOOD]');
          const isMedicine = ride.drop_location.includes('[MEDICINE]');

          let catBadgeStyle = 'border-amber-500/20 bg-amber-500/5 text-amber-500';
          let catLabel = '🚖 RIDE AVAILABLE';
          let Icon = Bike;

          if (isParcel) {
            catBadgeStyle = 'border-brand/20 bg-brand/5 text-brand';
            catLabel = '📦 PARCEL';
            Icon = PackageOpen;
          } else if (isFood) {
            catBadgeStyle = 'border-red-500/20 bg-red-500/5 text-red-500';
            catLabel = '🍔 FOOD';
            Icon = ShoppingBag;
          } else if (isMedicine) {
            catBadgeStyle = 'border-blue-500/20 bg-blue-500/5 text-blue-500';
            catLabel = '💊 MEDICINE';
            Icon = Pill;
          }

          if (isHi) {
            if (isParcel) catLabel = '📦 पार्सल पैकेट';
            else if (isFood) catLabel = '🍔 भोजन वितरण';
            else if (isMedicine) catLabel = '💊 चिकित्सा वितरण';
            else catLabel = '🚖 टैक्सी यात्रा';
          }

          // Clean drop string
          const cleanDrop = ride.drop_location.replace(/🚖 |📦 |🍔 |💊 |\[.*?\] /g, '').trim();

          return (
            <div
              key={ride.id}
              className="bg-dark-card border border-dark-border rounded-xl p-4 shadow-sm hover:shadow-md transition-all relative overflow-hidden select-none
                html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border"
            >
              <div className="flex justify-between items-start mb-3">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold border ${catBadgeStyle}`}>
                  <Icon size={12} />
                  <span>{catLabel}</span>
                </span>
                <span className="text-[10px] font-mono text-dark-muted html-[data-theme='light']:text-light-muted font-bold">
                  BK-{ride.id.substring(0, 6).toUpperCase()}
                </span>
              </div>

              {/* Card Meta Content */}
              <div className="space-y-2 mt-3 text-sm">
                <div className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold shrink-0 mt-0.5">🟢</span>
                  <span className="text-xs text-dark-text html-[data-theme='light']:text-light-text font-medium leading-tight">
                    <strong className="text-[10px] block font-mono text-dark-muted html-[data-theme='light']:text-light-muted font-semibold uppercase">
                      {isHi ? 'पिकअप स्थान:' : 'PICKUP location'}
                    </strong>
                    {ride.pickup_location}
                  </span>
                </div>

                <div className="flex items-start gap-2">
                  <span className="text-red-500 font-bold shrink-0 mt-0.5">🏁</span>
                  <span className="text-xs text-dark-text html-[data-theme='light']:text-light-text font-medium leading-tight truncate">
                    <strong className="text-[10px] block font-mono text-dark-muted html-[data-theme='light']:text-light-muted font-semibold uppercase">
                      {isHi ? 'ड्रॉप स्थान:' : 'DROP TARGET'}
                    </strong>
                    {cleanDrop}
                  </span>
                </div>
              </div>

              {/* Bottom control row */}
              <div className="flex justify-between items-center mt-4 pt-3.5 border-t border-dark-border html-[data-theme='light']:border-light-border">
                <div>
                  <span className="text-[9px] uppercase font-bold tracking-wider text-dark-muted html-[data-theme='light']:text-light-muted block">
                    {isHi ? 'ग्राहक किराया:' : 'Fare Rate'}
                  </span>
                  <span className="text-lg font-extrabold text-brand font-mono">
                    {ride.fare}
                  </span>
                </div>

                <button
                  onClick={() => onAccept(ride.id)}
                  className="bg-brand hover:bg-brand-hover text-black font-extrabold text-xs px-3.5 py-2.5 rounded-lg uppercase tracking-wide flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                >
                  <span>{isHi ? 'टास्क स्वीकार करें' : 'Accept Task'}</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
