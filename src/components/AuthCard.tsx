/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Phone, Lock, Eye, EyeOff, ShieldCheck, Car, KeySquare, HelpCircle } from 'lucide-react';
import { PriceSettings } from '../types.js';

interface AuthCardProps {
  onLogin: (phone: string, password: string) => Promise<void>;
  onRegister: (name: string, vehicleNo: string, phone: string, password: string) => Promise<void>;
  config: PriceSettings | null;
  language: 'en' | 'hi';
}

export default function AuthCard({
  onLogin,
  onRegister,
  config,
  language
}: AuthCardProps) {
  const isHi = language === 'hi';
  const [isLoginTab, setIsLoginTab] = useState(true);
  
  // Form fields
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [driverName, setDriverName] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !password.trim()) {
      alert(isHi ? '⚠️ कृपया फोन और पासवर्ड सही ढंग से भरें!' : '⚠️ Please fill phone and password correctly!');
      return;
    }

    if (isLoginTab) {
      await onLogin(phone.trim(), password.trim());
    } else {
      if (!driverName.trim() || !vehicleNo.trim()) {
        alert(isHi ? '⚠️ कृपया पूरा नाम और वाहन संख्या भरें!' : '⚠️ Complete all registration inputs!');
        return;
      }
      await onRegister(driverName.trim(), vehicleNo.trim(), phone.trim(), password.trim());
    }
  };

  const termsUrl = config?.url_terms || '#';
  const helpUrl = config?.url_help || '#';

  return (
    <div className="bg-dark-card border border-dark-border rounded-2xl p-6 shadow-xl w-full max-w-md mx-auto select-none
      html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border transition-all">
      
      {/* Tab Switcher */}
      <div className="flex bg-dark-input html-[data-theme='light']:bg-light-input border border-dark-border html-[data-theme='light']:border-light-border rounded-xl p-1 mb-6">
        <button
          type="button"
          onClick={() => {
            setIsLoginTab(true);
            setTermsAccepted(false);
          }}
          className={`flex-1 py-2.5 text-xs uppercase font-extrabold tracking-wider rounded-lg transition-all cursor-pointer
            ${isLoginTab 
              ? 'bg-brand text-black shadow-sm' 
              : 'text-dark-muted html-[data-theme=\'light\']:text-light-muted hover:text-dark-text html-[data-theme=\'light\']:hover:text-light-text'
            }`}
        >
          {isHi ? 'पायलट लॉगिन' : 'Driver Login'}
        </button>
        <button
          type="button"
          onClick={() => {
            setIsLoginTab(false);
            setTermsAccepted(false);
          }}
          className={`flex-1 py-2.5 text-xs uppercase font-extrabold tracking-wider rounded-lg transition-all cursor-pointer
            ${!isLoginTab 
              ? 'bg-brand text-black shadow-sm' 
              : 'text-dark-muted html-[data-theme=\'light\']:text-light-muted hover:text-dark-text html-[data-theme=\'light\']:hover:text-light-text'
            }`}
        >
          {isHi ? 'पार्टनर बनें' : 'Join Partner'}
        </button>
      </div>

      {/* Screen Title */}
      <h2 className="text-lg font-bold font-display text-brand text-center mb-6 uppercase tracking-wider">
        {isLoginTab 
          ? (isHi ? 'चालक लॉगिन' : 'Driver Account Login') 
          : (isHi ? 'पायलट पंजीकरण' : 'Register New Partner')}
      </h2>

      {/* Form Details */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Join Partner Fields */}
        {!isLoginTab && (
          <>
            {/* Pilot Name */}
            <div className="space-y-1.5">
              <label className="block text-[10px] text-dark-muted html-[data-theme='light']:text-light-muted uppercase font-bold tracking-wider font-mono">
                {isHi ? 'पायलट का पूरा नाम' : 'Pilot Full Name'}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-muted html-[data-theme='light']:text-light-muted">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  required
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder={isHi ? 'पूरा नाम दर्ज करें' : 'Enter full name'}
                  className="w-full bg-dark-input text-dark-text border border-dark-border html-[data-theme='light']:bg-light-input html-[data-theme='light']:text-light-text html-[data-theme='light']:border-light-border rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-all focus:border-brand/60"
                />
              </div>
            </div>

            {/* Vehicle Number */}
            <div className="space-y-1.5">
              <label className="block text-[10px] text-dark-muted html-[data-theme='light']:text-light-muted uppercase font-bold tracking-wider font-mono">
                {isHi ? 'वाहन संख्या' : 'Vehicle Number'}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-muted html-[data-theme='light']:text-light-muted">
                  <Car size={16} />
                </span>
                <input
                  type="text"
                  required
                  value={vehicleNo}
                  onChange={(e) => setVehicleNo(e.target.value)}
                  placeholder={isHi ? 'UP32-XX-XXXX' : 'Enter vehicle registration number'}
                  className="w-full bg-dark-input text-dark-text border border-dark-border html-[data-theme='light']:bg-light-input html-[data-theme='light']:text-light-text html-[data-theme='light']:border-light-border rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-all focus:border-brand/60 uppercase"
                />
              </div>
            </div>
          </>
        )}

        {/* Mobile Number */}
        <div className="space-y-1.5">
          <label className="block text-[10px] text-dark-muted html-[data-theme='light']:text-light-muted uppercase font-bold tracking-wider font-mono">
            {isHi ? 'मोबाइल नंबर' : 'Mobile Number'}
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-muted html-[data-theme='light']:text-light-muted">
              <Phone size={16} />
            </span>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={isHi ? 'मोबाइल नंबर दर्ज करें' : 'Enter mobile number'}
              className="w-full bg-dark-input text-dark-text border border-dark-border html-[data-theme='light']:bg-light-input html-[data-theme='light']:text-light-text html-[data-theme='light']:border-light-border rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-all focus:border-brand/60"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5 font-sans">
          <div className="flex justify-between items-center text-[10px] text-dark-muted html-[data-theme='light']:text-light-muted uppercase font-bold tracking-wider font-mono">
            <label>{isHi ? 'सुरक्षित पासवर्ड' : 'Password'}</label>
          </div>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-muted html-[data-theme='light']:text-light-muted">
              <Lock size={16} />
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-dark-input text-dark-text border border-dark-border html-[data-theme='light']:bg-light-input html-[data-theme='light']:text-light-text html-[data-theme='light']:border-light-border rounded-xl pl-10 pr-10 py-3 text-sm outline-none transition-all focus:border-brand/60"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-dark-muted html-[data-theme='light']:text-light-muted hover:text-dark-text transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Legal Terms validation */}
        <div className="flex items-start gap-2.5 pt-2 text-xs text-dark-muted html-[data-theme='light']:text-light-muted line-height-relaxed select-none">
          <input
            type="checkbox"
            id="authTermsCheck"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="w-4 h-4 rounded-sm border-dark-border text-brand focus:ring-brand accent-brand cursor-pointer mt-0.5 shrink-0"
          />
          <label htmlFor="authTermsCheck" className="cursor-pointer">
            {isHi ? (
              <>
                मैं कंपनी के सत्यापित{' '}
                <a
                  href={termsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand hover:underline font-bold"
                >
                  नियम और शर्तों
                </a>{' '}
                से पूर्णतः सहमत हूँ।
              </>
            ) : (
              <>
                I completely agree to the verified{' '}
                <a
                  href={termsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand hover:underline font-bold"
                >
                  Terms & Conditions
                </a>{' '}
                governing this pilot partner applet.
              </>
            )}
          </label>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!termsAccepted}
          className="w-full bg-brand hover:bg-brand-hover text-black py-4 rounded-xl text-sm font-bold tracking-wide uppercase transition-all shadow-md hover:shadow-brand/20 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isLoginTab 
            ? (isHi ? 'लॉगिन करें' : 'Login') 
            : (isHi ? 'रजिस्टर करें और शुरू करें' : 'Register & Join')}
        </button>
      </form>

      {/* Online Help Integration links */}
      <div className="mt-5 pt-5 border-t border-dark-border html-[data-theme='light']:border-light-border text-center">
        <a
          href={helpUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-dark-muted html-[data-theme='light']:text-light-muted hover:text-brand text-xs font-bold font-mono tracking-wide inline-flex items-center gap-1.5 transition-colors uppercase"
        >
          <HelpCircle size={14} className="text-brand" />
          <span>{isHi ? '🤝 सहायता और समर्थन चाहिए?' : '🤝 Need Help & Support?'}</span>
        </a>
      </div>
    </div>
  );
}
