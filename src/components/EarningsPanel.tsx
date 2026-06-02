/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Driver, Ride } from '../types.js';
import { BASE_SUPABASE_URL, AUTH_HEADERS } from '../constants.js';
import { CreditCard, Wallet, Calendar, Sparkles, RefreshCcw, PackageOpen, Bike, ShoppingBag, Pill } from 'lucide-react';

interface EarningsPanelProps {
  driver: Driver;
  language: 'en' | 'hi';
}

export default function EarningsPanel({
  driver,
  language
}: EarningsPanelProps) {
  const isHi = language === 'hi';
  const [history, setHistory] = useState<Ride[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const loadPastTripsLedger = async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch(
        `${BASE_SUPABASE_URL}/rides?driver_id=eq.${driver.id}&status=eq.Completed&order=created_at.desc`,
        { headers: AUTH_HEADERS }
      );
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        setHistory(data);
      }
    } catch (err) {
      console.error('Error fetching past finished bookkeeping records:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadPastTripsLedger();
  }, [driver.id]);

  // safe values
  const primaryBal = parseFloat(driver.primary_wallet?.toString() || '0').toFixed(2);
  const earnedBal = parseFloat(driver.wallet_balance?.toString() || '0').toFixed(2);
  const todayBal = parseFloat(driver.today_earning?.toString() || '0').toFixed(2);
  const weeklyBal = parseFloat(driver.weekly_earning?.toString() || '0').toFixed(2);

  return (
    <div className="space-y-6 max-w-md mx-auto select-none">
      
      {/* Dynamic Header row */}
      <h2 className="text-[11px] font-extrabold text-dark-muted html-[data-theme='light']:text-light-muted uppercase tracking-widest font-mono">
        {isHi ? '📊 मेरी कमाई और वित्तीय विवरण' : '📊 My Wallet & History Metrics'}
      </h2>

      {/* Grid of Double wallet */}
      <div className="space-y-3">
        {/* Core Primary Wallet holding recharge tokens */}
        <div className="bg-gradient-to-br from-blue-700 to-blue-500 rounded-2xl p-5 text-white shadow-md relative overflow-hidden">
          <div className="absolute right-4 top-4 opacity-15">
            <CreditCard size={64} />
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-75 font-mono">
            {isHi ? '💳 प्राइमरी रिफंड वॉलेट (रीचार्ज)' : '💳 Primary Wallet (Recharge Balance)'}
          </span>
          <div className="text-3xl font-black font-mono mt-1.5 leading-none">
            ₹{primaryBal}
          </div>
          <p className="text-[10px] opacity-70 mt-2 font-mono">
            {isHi ? 'कमीशन दरें इसी वॉलेट से काटी जाएंगी' : 'Deductions rate will verify this gateway panel'}
          </p>
        </div>

        {/* Dynamic Earn Ledger balance */}
        <div className="bg-gradient-to-br from-brand-hover to-brand rounded-2xl p-5 text-black shadow-md relative overflow-hidden">
          <div className="absolute right-4 top-4 opacity-15">
            <Wallet size={64} />
          </div>
          <span className="text-[10px] uppercase font-bold tracking-wider opacity-75 font-mono text-zinc-900">
            {isHi ? '💼 मेरी संचित वास्तविक कमाई' : '💼 My Dynamic Earning Balance'}
          </span>
          <div className="text-2xl font-black font-mono mt-1.5 leading-none text-zinc-950">
            ₹{earnedBal}
          </div>
          <p className="text-[9px] font-semibold text-zinc-800 uppercase mt-2 select-none tracking-wider font-mono">
            {isHi ? 'सुरक्षित ऑनलाइन वॉलेट' : 'SECURE CASH OUTS GUARANTEED'}
          </p>
        </div>

        {/* Lower subdivision double box */}
        <div className="grid grid-cols-2 gap-3">
          {/* Today Earning mini box */}
          <div className="bg-dark-card border border-dark-border rounded-xl p-3.5
            html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border">
            <span className="text-[9px] uppercase font-bold text-dark-muted html-[data-theme='light']:text-light-muted block font-mono">
              {isHi ? '☀️ आज की आय' : "☀️ Today's Income"}
            </span>
            <span className="text-lg font-extrabold text-dark-text html-[data-theme='light']:text-light-text font-mono mt-0.5 block">
              ₹{todayBal}
            </span>
          </div>

          {/* Weekly income mini box */}
          <div className="bg-dark-card border border-dark-border rounded-xl p-3.5
            html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border">
            <span className="text-[9px] uppercase font-bold text-dark-muted html-[data-theme='light']:text-light-muted block font-mono">
              {isHi ? '🗓️ साप्ताहिक आय' : '🗓️ Weekly Income'}
            </span>
            <span className="text-lg font-extrabold text-dark-text html-[data-theme='light']:text-light-text font-mono mt-0.5 block">
              ₹{weeklyBal}
            </span>
          </div>
        </div>
      </div>

      {/* Past Ride history list ledger */}
      <div className="space-y-3.5 pt-4">
        <div className="flex justify-between items-center text-[10px] font-extrabold text-dark-muted html-[data-theme='light']:text-light-muted uppercase tracking-widest font-mono">
          <span>{isHi ? '📊 पूर्ण किए गए कार्य बहीखाता' : '📊 Completed Task Ledger'}</span>
          <button 
            type="button"
            onClick={loadPastTripsLedger}
            className="hover:text-brand p-1 cursor-pointer"
            title="Refresh Ledger Logs List"
          >
            <RefreshCcw size={12} className={loadingHistory ? 'animate-spin' : ''} />
          </button>
        </div>

        {loadingHistory ? (
          <div className="space-y-2 py-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-dark-card border border-dark-border h-20 rounded-xl animate-pulse
                html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border" />
            ))}
          </div>
        ) : history.length === 0 ? (
          <div className="bg-dark-card border border-dark-border rounded-xl p-6 text-center
            html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border">
            <span className="text-xs text-dark-muted html-[data-theme='light']:text-light-muted">
              {isHi ? 'चालू खाते में अभी तक कोई समाप्त कार्य लॉग नहीं है।' : 'No completed jobs recorded on your account ledger.'}
            </span>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
            {history.map((record) => {
              const isParcel = record.drop_location.includes('[PARCEL]');
              const isFood = record.drop_location.includes('[FOOD]');
              const isMedicine = record.drop_location.includes('[MEDICINE]');

              let catType = '𚖖 RIDE';
              let Icon = Bike;
              let iconColor = 'text-amber-500';

              if (isParcel) {
                catType = '📦 PARCEL';
                Icon = PackageOpen;
                iconColor = 'text-brand';
              } else if (isFood) {
                catType = '🍔 FOOD';
                Icon = ShoppingBag;
                iconColor = 'text-red-500';
              } else if (isMedicine) {
                catType = '💊 MEDICINE';
                Icon = Pill;
                iconColor = 'text-blue-500';
              }

              if (isHi) {
                if (isParcel) catType = '📦 पार्सल पैकेट';
                else if (isFood) catType = '🍔 भोजन पैकेट';
                else if (isMedicine) catType = '💊 चिकित्सा पैकेट';
                else catType = '𚖖 टैक्सी ट्रिप';
              }

              const cleanDrop = record.drop_location.replace(/𚖖 |📦 |🍔 |💊 |\[.*?\] /g, '').trim();

              return (
                <div
                  key={record.id}
                  className="bg-dark-input border border-dark-border rounded-xl p-3.5 text-xs text-left grid grid-cols-12 gap-2 select-none
                    html-[data-theme='light']:bg-light-input html-[data-theme='light']:border-light-border"
                >
                  <div className="col-span-8 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Icon className={iconColor} size={14} />
                      <span className="font-extrabold text-[10px] uppercase text-dark-muted html-[data-theme='light']:text-light-muted block">
                        {catType} (BK-{record.id.substring(0, 5).toUpperCase()})
                      </span>
                    </div>
                    {record.distance && record.duration && (
                      <div className="text-[10px] text-dark-muted html-[data-theme='light']:text-light-muted font-mono leading-none">
                        📐 {record.distance} • ⏱️ {record.duration}
                      </div>
                    )}
                    <p className="text-dark-text html-[data-theme='light']:text-light-text font-bold truncate mt-1">
                      {isHi ? 'गंतव्य: ' : 'Drop Point: '}
                      <span className="font-normal text-dark-muted html-[data-theme='light']:text-light-muted">{cleanDrop.substring(0, 36)}...</span>
                    </p>
                  </div>
                  <div className="col-span-4 flex items-center justify-end">
                    <span className="text-base font-extrabold text-emerald-500 font-mono">
                      + {record.fare}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
