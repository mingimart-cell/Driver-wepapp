/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Driver, PriceSettings, Language } from '../types.js';
import { Globe, Moon, Sun, X, LogOut, Info, Shield, HelpCircle, Download, BookOpen } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  driver: Driver | null;
  onLogout: () => void;
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  currentTheme: 'dark' | 'light';
  onThemeChange: (theme: 'dark' | 'light') => void;
  config: PriceSettings | null;
}

export default function Sidebar({
  isOpen,
  onClose,
  driver,
  onLogout,
  currentLanguage,
  onLanguageChange,
  currentTheme,
  onThemeChange,
  config
}: SidebarProps) {
  const isHi = currentLanguage === 'hi';

  const missionUrl = config?.url_mission || '#';
  const howUrl = config?.url_how_it_works || '#';
  const termsUrl = config?.url_terms || '#';
  const helpUrl = config?.url_help || '#';
  const downloadUrl = config?.url_download_app || '#';

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <div
        className={`fixed top-0 right-0 h-full w-[290px] bg-dark-card border-l border-dark-border shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-in-out select-none
          html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-4 border-b border-dark-border html-[data-theme='light']:border-light-border">
          <h3 className="text-base font-bold tracking-wide font-display text-brand">
            {isHi ? 'मेन्यू विकल्प' : 'Menu Options'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded-lg text-dark-text html-[data-theme='light']:text-light-text transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Active User Account profile */}
          {driver && (
            <div className="bg-dark-input html-[data-theme='light']:bg-light-input border border-dark-border html-[data-theme='light']:border-light-border rounded-xl p-4">
              <span className="text-[10px] uppercase tracking-wider text-dark-muted html-[data-theme='light']:text-light-muted font-bold font-mono">
                {isHi ? 'सक्रिय खाता' : 'Active Account'}
              </span>
              <div className="text-base font-bold text-brand mt-1 uppercase font-display truncate">
                {driver.driver_name}
              </div>
              <div className="text-xs text-dark-muted html-[data-theme='light']:text-light-muted mt-0.5 truncate font-mono">
                {driver.vehicle_no || 'No Vehicle'}
              </div>
            </div>
          )}

          {/* Theme selection */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold tracking-wider text-dark-muted html-[data-theme='light']:text-light-muted font-mono flex items-center gap-1.5">
              {currentTheme === 'dark' ? <Moon size={12} /> : <Sun size={12} />}
              {isHi ? 'विजुअल थीम' : 'Visual Theme'}
            </label>
            <select
              value={currentTheme}
              onChange={(e) => onThemeChange(e.target.value as 'dark' | 'light')}
              className="w-full bg-dark-input text-dark-text border border-dark-border rounded-lg px-3 py-2 text-sm outline-none cursor-pointer font-sans
                html-[data-theme='light']:bg-light-input html-[data-theme='light']:text-light-text html-[data-theme='light']:border-light-border"
            >
              <option value="dark">🌙 {isHi ? 'डार्क मोड' : 'Dark Mode'}</option>
              <option value="light">☀️ {isHi ? 'लाइट मोड' : 'Light Mode'}</option>
            </select>
          </div>

          {/* Language selection */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold tracking-wider text-dark-muted html-[data-theme='light']:text-light-muted font-mono flex items-center gap-1.5">
              <Globe size={12} />
              {isHi ? 'भाषा / Language' : 'Language / भाषा'}
            </label>
            <select
              value={currentLanguage}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="w-full bg-dark-input text-dark-text border border-dark-border rounded-lg px-3 py-2 text-sm outline-none cursor-pointer font-sans
                html-[data-theme='light']:bg-light-input html-[data-theme='light']:text-light-text html-[data-theme='light']:border-light-border"
            >
              <option value="en">English</option>
              <option value="hi">Hindi (हिंदी)</option>
            </select>
          </div>

          {/* Nav list routing links */}
          <div className="pt-4 border-t border-dark-border html-[data-theme='light']:border-light-border space-y-2.5">
            <a
              href={missionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 w-full p-2.5 bg-dark-input text-dark-text rounded-lg border border-dark-border hover:border-brand/40 text-sm font-medium transition-all
                html-[data-theme='light']:bg-light-input html-[data-theme='light']:text-light-text html-[data-theme='light']:border-light-border"
            >
              <Info size={16} className="text-brand shrink-0" />
              <span>{isHi ? 'हमारा उद्देश्य' : 'Our Mission'}</span>
            </a>

            <a
              href={howUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 w-full p-2.5 bg-dark-input text-dark-text rounded-lg border border-dark-border hover:border-brand/40 text-sm font-medium transition-all
                html-[data-theme='light']:bg-light-input html-[data-theme='light']:text-light-text html-[data-theme='light']:border-light-border"
            >
              <BookOpen size={16} className="text-brand shrink-0" />
              <span>{isHi ? 'यह काम कैसे करता है' : 'How It Works'}</span>
            </a>

            <a
              href={termsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 w-full p-2.5 bg-dark-input text-dark-text rounded-lg border border-dark-border hover:border-brand/40 text-sm font-medium transition-all
                html-[data-theme='light']:bg-light-input html-[data-theme='light']:text-light-text html-[data-theme='light']:border-light-border"
            >
              <Shield size={16} className="text-brand shrink-0" />
              <span>{isHi ? 'नियम और शर्तें' : 'Terms & Conditions'}</span>
            </a>

            <a
              href={helpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 w-full p-2.5 bg-dark-input text-dark-text rounded-lg border border-dark-border hover:border-brand/40 text-sm font-medium transition-all
                html-[data-theme='light']:bg-light-input html-[data-theme='light']:text-light-text html-[data-theme='light']:border-light-border"
            >
              <HelpCircle size={16} className="text-brand shrink-0" />
              <span>{isHi ? 'सहायता केंद्र' : 'Help & Support'}</span>
            </a>

            <a
              href={downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full p-3 bg-brand text-black font-bold rounded-lg hover:bg-brand-hover text-sm tracking-wide transition-all uppercase"
            >
              <Download size={16} />
              <span>{isHi ? 'ऐप डाउनलोड करें' : 'Download App'}</span>
            </a>
          </div>
        </div>

        {/* Footer info logout */}
        {driver && (
          <div className="p-5 border-t border-dark-border html-[data-theme='light']:border-light-border bg-dark-input/20 html-[data-theme='light']:bg-light-input/20">
            <button
              onClick={onLogout}
              className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors text-sm uppercase cursor-pointer"
            >
              <LogOut size={16} />
              <span>{isHi ? 'बाहर निकलें' : 'Logout'}</span>
            </button>
          </div>
        )}
      </div>
    </>
  );
}
