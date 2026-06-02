/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Driver, 
  Ride, 
  PriceSettings, 
  Language 
} from './types.js';
import { 
  BASE_SUPABASE_URL, 
  AUTH_HEADERS, 
  langDictionary 
} from './constants.js';

// Components
import Sidebar from './components/Sidebar.js';
import AuthCard from './components/AuthCard.js';
import LiveFeed from './components/LiveFeed.js';
import ActiveJob from './components/ActiveJob.js';
import EarningsPanel from './components/EarningsPanel.js';
import QRScannerPanel from './components/QRScannerPanel.js';
import ConfirmationModal from './components/ConfirmationModal.js';

// Elements
import { 
  Menu, 
  Power, 
  Compass, 
  CreditCard, 
  Clock, 
  UserCheck, 
  MapPin, 
  AlertOctagon,
  ShieldAlert,
  HelpCircle,
  Loader2,
  CheckCircle2
} from 'lucide-react';

export default function App() {
  // 1. Core State Managers
  const [driver, setDriver] = useState<Driver | null>(() => {
    const cached = localStorage.getItem("driver_session");
    return cached ? JSON.parse(cached) : null;
  });

  const [isRideLocked, setIsRideLocked] = useState<string | null>(() => {
    return localStorage.getItem("driver_locked_bid") || null;
  });

  const [activeRide, setActiveRide] = useState<Ride | null>(null);
  const [isDutyOn, setIsDutyOn] = useState<boolean>(false);
  
  const [currentLanguage, setCurrentLanguage] = useState<Language>(() => {
    return (localStorage.getItem("app_lang") as Language) || "en";
  });

  const [currentTheme, setCurrentTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem("app_theme") as 'dark' | 'light') || "dark";
  });

  const [activeTab, setActiveTab] = useState<'available' | 'livetask' | 'earnings'>('available');
  
  // UI states
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Data State storage lists
  const [availableJobs, setAvailableJobs] = useState<Ride[]>([]);
  const [adminConfig, setAdminConfig] = useState<PriceSettings | null>(null);

  // GPS Tracking references
  const [driverLat, setDriverLat] = useState<number>(26.8467);
  const [driverLon, setDriverLon] = useState<number>(80.9462);
  const gpsWatchIdRef = useRef<number | null>(null);

  // Polling intervals references
  const mainPollingTimerRef = useRef<NodeJS.Timeout | null>(null);

  const t = langDictionary[currentLanguage];

  // 2. Initialize Visual Theme & Load Configuration on Setup
  useEffect(() => {
    // Apply visual dark/light mode configurations to DOM roots
    if (currentTheme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [currentTheme]);

  // Read pricing admin parameters on load
  useEffect(() => {
    const fetchConfiguration = async () => {
      try {
        const res = await fetch(`${BASE_SUPABASE_URL}/price_settings?id=eq.1`, { headers: AUTH_HEADERS });
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setAdminConfig(data[0]);
          }
        }
      } catch (err) {
        console.warn('Configuration settings skipped or unable to contact rest gateways:', err);
      }
    };
    fetchConfiguration();
  }, []);

  // 3. Sync Active Locked Ride details
  useEffect(() => {
    if (!isRideLocked) {
      setActiveRide(null);
      return;
    }

    const loadLockedRide = async () => {
      try {
        const res = await fetch(`${BASE_SUPABASE_URL}/rides?id=eq.${isRideLocked}`, { headers: AUTH_HEADERS });
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setActiveRide(data[0]);
            // If ride completed in real DB while looking, unlock state
            if (data[0].status === 'Completed') {
              localStorage.removeItem("driver_locked_bid");
              setIsRideLocked(null);
              setActiveRide(null);
            }
          } else {
            // Ride no longer exists or canceled
            localStorage.removeItem("driver_locked_bid");
            setIsRideLocked(null);
          }
        }
      } catch (e) {
        console.warn('Locked ride loading error', e);
      }
    };

    loadLockedRide();
    // Re-verify locked state every 5 seconds to catch client boardings
    const interval = setInterval(loadLockedRide, 5000);
    return () => clearInterval(interval);
  }, [isRideLocked]);

  // 4. GPS Tracking Synchronizer
  useEffect(() => {
    if (!driver || !driver.id) return;

    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          setDriverLat(lat);
          setDriverLon(lon);

          // Only broadcast coordinates to Supabase when Duty on (prevents background tracking when offline)
          if (isDutyOn) {
            try {
              await fetch(`${BASE_SUPABASE_URL}/drivers?id=eq.${driver.id}`, {
                method: "PATCH",
                headers: AUTH_HEADERS,
                body: JSON.stringify({ latitude: lat, longitude: lon })
              });
            } catch (err) {
              // Fail silently in network flickers
            }
          }
        },
        (err) => {
          console.warn('GPS location tracking error:', err);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
      gpsWatchIdRef.current = watchId;
    }

    return () => {
      if (gpsWatchIdRef.current !== null) {
        navigator.geolocation.clearWatch(gpsWatchIdRef.current);
        gpsWatchIdRef.current = null;
      }
    };
  }, [driver?.id, isDutyOn]);

  // 5. Automatic 4-Second Live Radar Polling Setup
  const syncPendingRequests = async () => {
    if (!driver) return;

    // A. Sync Driver's wallet metrics and account details (in case admin updates balances or verifications)
    try {
      const res = await fetch(`${BASE_SUPABASE_URL}/drivers?id=eq.${driver.id}`, { headers: AUTH_HEADERS });
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          const updatedDriver = data[0];
          setDriver(updatedDriver);
          localStorage.setItem("driver_session", JSON.stringify(updatedDriver));
        }
      }
    } catch (e) {}

    // B. If Duty On is active, fetch pending radar booking jobs
    if (isDutyOn) {
      try {
        const res = await fetch(`${BASE_SUPABASE_URL}/rides?status=eq.Pending`, { headers: AUTH_HEADERS });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setAvailableJobs(data);
          }
        }
      } catch (err) {}
    } else {
      setAvailableJobs([]);
    }
  };

  useEffect(() => {
    if (driver && driver.id) {
      // Sync immediately on focus/duty changes
      syncPendingRequests();

      mainPollingTimerRef.current = setInterval(() => {
        syncPendingRequests();
      }, 4000);
    }

    return () => {
      if (mainPollingTimerRef.current) {
        clearInterval(mainPollingTimerRef.current);
        mainPollingTimerRef.current = null;
      }
    };
  }, [driver?.id, isDutyOn]);

  // 6. Theme and Language Selectors callbacks
  const handleLanguageChange = (lang: Language) => {
    setCurrentLanguage(lang);
    localStorage.setItem("app_lang", lang);
  };

  const handleThemeChange = (theme: 'dark' | 'light') => {
    setCurrentTheme(theme);
    localStorage.setItem("app_theme", theme);
  };

  // 7. Security and authentication handlers
  const handleLogin = async (phoneStr: string, passwordStr: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(
        `${BASE_SUPABASE_URL}/drivers?phone=eq.${phoneStr}&password=eq.${passwordStr}`,
        { method: "GET", headers: AUTH_HEADERS }
      );
      const data = await res.json();
      setIsLoading(false);

      if (res.ok && data && data.length > 0) {
        const driverProfile = data[0];
        setDriver(driverProfile);
        localStorage.setItem("driver_session", JSON.stringify(driverProfile));
      } else {
        alert(
          currentLanguage === "hi" 
            ? "✕ प्रमाणीकरण विफल! गलत फोन नंबर या पासवर्ड।" 
            : "✕ Authentication failed! Incorrect phone or password."
        );
      }
    } catch (err) {
      setIsLoading(false);
      alert("System connection timeout. Please check your network connection.");
    }
  };

  const handleRegister = async (name: string, vehicleNo: string, phoneStr: string, passwordStr: string) => {
    setIsLoading(true);
    try {
      // Create new driver account, assigning standard free recharge balance of ₹150.00 to try the app
      const res = await fetch(`${BASE_SUPABASE_URL}/drivers`, {
        method: "POST",
        headers: AUTH_HEADERS,
        body: JSON.stringify({
          driver_name: name,
          vehicle_no: vehicleNo,
          phone: phoneStr,
          password: passwordStr,
          is_available: true,
          is_verified: false, // will require verification before job access
          primary_wallet: 150.00
        })
      });
      const data = await res.json();
      setIsLoading(false);

      if (res.ok && data && data.length > 0) {
        alert(
          currentLanguage === 'hi' 
            ? "🎉 पंजीकरण पूरा हुआ! आपका खाता वर्तमान में समीक्षा के अधीन है।" 
            : "🎉 Registration Complete! Your account is under review."
        );
        const registeredDriver = data[0];
        setDriver(registeredDriver);
        localStorage.setItem("driver_session", JSON.stringify(registeredDriver));
      } else {
        alert("Registration failed. Mobile number might already exist.");
      }
    } catch (err) {
      setIsLoading(false);
      alert("Registration failed. Please attempt with unique details.");
    }
  };

  const handleLogout = () => {
    if (!confirm(currentLanguage === 'hi' ? 'क्या आप लॉग आउट करना चाहते हैं?' : 'Are you sure you want to logout?')) return;
    setIsDutyOn(false);
    setAvailableJobs([]);
    setActiveRide(null);
    setIsRideLocked(null);
    if (mainPollingTimerRef.current) {
      clearInterval(mainPollingTimerRef.current);
      mainPollingTimerRef.current = null;
    }
    if (gpsWatchIdRef.current !== null) {
      navigator.geolocation.clearWatch(gpsWatchIdRef.current);
      gpsWatchIdRef.current = null;
    }
    localStorage.clear();
    setDriver(null);
    setActiveTab('available');
    setIsSidebarOpen(false);
  };

  // Sandbox Verification Bypass helper (enables quick mock testing)
  const handleSandboxApproveAccount = async () => {
    if (!driver) return;
    setIsLoading(true);
    try {
      const res = await fetch(`${BASE_SUPABASE_URL}/drivers?id=eq.${driver.id}`, {
        method: 'PATCH',
        headers: AUTH_HEADERS,
        body: JSON.stringify({ is_verified: true })
      });
      if (res.ok) {
        const approvedDriver = { ...driver, is_verified: true };
        setDriver(approvedDriver);
        localStorage.setItem("driver_session", JSON.stringify(approvedDriver));
        alert('🎉 Sandbox Account Instantly Approved! You can now operate the Live Radar.');
      }
    } catch (err) {
      console.warn('Sandbox verification setup failed', err);
    } finally {
      setIsLoading(false);
    }
  };

  // 8. Duty Toggle Handler (Verifies Wallet minimum limits)
  const handleDutyToggle = async () => {
    if (!driver) return;

    if (!isDutyOn) {
      setIsLoading(true);
      try {
        const res = await fetch(`${BASE_SUPABASE_URL}/drivers?id=eq.${driver.id}`, { headers: AUTH_HEADERS });
        if (res.ok) {
          const records = await res.json();
          setIsLoading(false);

          if (records && records.length > 0) {
            const currentPilotRecord = records[0];
            const currentPrimaryBalance = parseFloat(currentPilotRecord.primary_wallet || '0');
            const neededLimit = adminConfig?.min_wallet_limit ? parseFloat(adminConfig.min_wallet_limit.toString()) : 100;

            if (currentPrimaryBalance < neededLimit) {
              setIsDutyOn(false);
              alert(
                t.lowBalanceAlert + 
                ` \n(Current Balance: ₹${currentPrimaryBalance.toFixed(2)} / Minimum Required Limit: ₹${neededLimit})`
              );
              return;
            }

            // Wallet approved, turn on duty
            setIsDutyOn(true);
            alert(
              currentLanguage === 'hi' 
                ? "✅ ड्यूटी सफलतापूर्वक चालू हो गई है!" 
                : "✅ Duty turned on successfully!"
            );
          }
        }
      } catch (err) {
        setIsLoading(false);
        alert('Duty check failed. Please try again.');
      }
    } else {
      setIsDutyOn(false);
      setAvailableJobs([]);
      alert(
        currentLanguage === 'hi' 
          ? "🛑 ड्यूटी बंद कर दी गई है।" 
          : "🛑 Duty turned off."
      );
    }
  };

  // 9. Accept Job handler
  const handleAcceptJob = async (bId: string) => {
    if (!driver) return;
    if (!isDutyOn) {
      alert(t.dutyTurnOnPrompt);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${BASE_SUPABASE_URL}/rides?id=eq.${bId}&status=eq.Pending`, {
        method: "PATCH",
        headers: AUTH_HEADERS,
        body: JSON.stringify({ status: 'Accepted', driver_id: driver.id })
      });
      const data = await res.ok ? await res.json() : [];
      setIsLoading(false);

      if (res.ok && data && data.length > 0) {
        setIsRideLocked(bId);
        localStorage.setItem("driver_locked_bid", bId);
        setAvailableJobs([]);
        setActiveTab('livetask');
      } else {
        alert('✕ This task has already been accepted by another partner.');
      }
    } catch (err) {
      setIsLoading(false);
      alert('Network error accepting task. Try again.');
    }
  };

  // 10. Passenger boarding QR Success validation
  const handleQRScannerSuccess = async (scannedCode: string) => {
    if (!isRideLocked) return;
    setIsLoading(true);
    try {
      const res = await fetch(`${BASE_SUPABASE_URL}/rides?id=eq.${isRideLocked}`, {
        method: 'PATCH',
        headers: AUTH_HEADERS,
        body: JSON.stringify({ status: 'Started' })
      });
      setIsLoading(false);

      if (res.ok) {
        setIsScannerOpen(false);
        // Refresh active locked task state to show 'Started'
        setActiveRide(prev => prev ? { ...prev, status: 'Started' } : null);
        alert(
          currentLanguage === 'hi' 
            ? '🏁 यात्रा शुरू हो गई है! कृपया ग्राहक को सुरक्षित रूप से गंतव्य तक पहुंचाएं।' 
            : '🏁 Boarding verified! Ride has successfully started. Drive safely to destination.'
        );
      }
    } catch (err) {
      setIsLoading(false);
      alert('Handshake verification failed. Please try again.');
    }
  };

  // 11. Ride conclusion and primary wallet deduction computation
  const calcKM = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in KM
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) + 
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  };

  const executeFinalDeductionCalculation = async (bId: string) => {
    if (!driver) return;
    setIsLoading(true);

    try {
      // A. Load Ride Coordinates info
      const rideRes = await fetch(`${BASE_SUPABASE_URL}/rides?id=eq.${bId}`, { headers: AUTH_HEADERS });
      const rideData = await rideRes.json();
      if (!rideRes.ok || rideData.length === 0) {
        setIsLoading(false);
        alert("Ride details loading error.");
        return;
      }

      const activeBooking = rideData[0];
      const pLat = activeBooking.pickup_lat || 26.8467;
      const pLon = activeBooking.pickup_lon || 80.9462;
      
      // Calculate dynamic road distance via GPS drop location
      let roadDistanceKM = 0;
      try {
        const osrmRes = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${pLon},${pLat};${driverLon},${driverLat}?overview=false`
        );
        const osrmData = await osrmRes.json();
        if (osrmData?.routes?.length > 0) {
          roadDistanceKM = osrmData.routes[0].distance / 1000;
        }
      } catch (err) {
        // Fallback formula
        roadDistanceKM = calcKM(pLat, pLon, driverLat, driverLon) * 1.30;
      }

      if (roadDistanceKM < 1.0) roadDistanceKM = 1.2;

      // B. Compute dynamic rider fares
      const baseFare = adminConfig?.base_fare ? parseFloat(adminConfig.base_fare.toString()) : 50;
      const perKmFare = adminConfig?.per_km_fare ? parseFloat(adminConfig.per_km_fare.toString()) : 12;
      const finalCalculatedFareInt = Math.round(baseFare + (roadDistanceKM * perKmFare));
      const finalCalculatedFareStr = "₹" + finalCalculatedFareInt;

      // C. Compute commission rate
      let primaryWalletDeductionCost = 0;
      const dValue = adminConfig?.deduction_value ? parseFloat(adminConfig.deduction_value.toString()) : 10;

      if (adminConfig?.deduction_mode === "Percentage") {
        primaryWalletDeductionCost = (finalCalculatedFareInt * dValue) / 100;
      } else {
        primaryWalletDeductionCost = dValue;
      }

      // D. Pull fresh driver stats to prevent balance overwrite
      const freshRes = await fetch(`${BASE_SUPABASE_URL}/drivers?id=eq.${driver.id}`, { headers: AUTH_HEADERS });
      const freshData = await freshRes.json();
      
      let latestPrimaryBalance = 0;
      let latestEarningBalance = 0;
      let latestTodayEarning = 0;
      let latestWeeklyEarning = 0;

      if (freshRes.ok && freshData.length > 0) {
        latestPrimaryBalance = parseFloat(freshData[0].primary_wallet || '0');
        latestEarningBalance = parseFloat(freshData[0].wallet_balance || '0');
        latestTodayEarning = parseFloat(freshData[0].today_earning || '0');
        latestWeeklyEarning = parseFloat(freshData[0].weekly_earning || '0');
      } else {
        latestPrimaryBalance = parseFloat(driver.primary_wallet?.toString() || '0');
        latestEarningBalance = parseFloat(driver.wallet_balance?.toString() || '0');
        latestTodayEarning = parseFloat(driver.today_earning?.toString() || '0');
        latestWeeklyEarning = parseFloat(driver.weekly_earning?.toString() || '0');
      }

      // Compute new wallet counters
      const updatedPrimaryBalance = latestPrimaryBalance - primaryWalletDeductionCost;
      const updatedEarningBalance = latestEarningBalance + finalCalculatedFareInt;
      const updatedTodayEarning = latestTodayEarning + finalCalculatedFareInt;
      const updatedWeeklyEarning = latestWeeklyEarning + finalCalculatedFareInt;

      // E. Update driver ledger details
      await fetch(`${BASE_SUPABASE_URL}/drivers?id=eq.${driver.id}`, {
        method: "PATCH",
        headers: AUTH_HEADERS,
        body: JSON.stringify({
          primary_wallet: updatedPrimaryBalance,
          wallet_balance: updatedEarningBalance,
          today_earning: updatedTodayEarning,
          weekly_earning: updatedWeeklyEarning
        })
      });

      // F. Update rides status details
      await fetch(`${BASE_SUPABASE_URL}/rides?id=eq.${bId}`, {
        method: "PATCH",
        headers: AUTH_HEADERS,
        body: JSON.stringify({
          drop_lat: driverLat,
          drop_lon: driverLon,
          distance: roadDistanceKM.toFixed(1) + " km",
          duration: Math.round(roadDistanceKM * 2.5) + " mins",
          fare: finalCalculatedFareStr,
          status: "Completed"
        })
      });

      // G. Reset local buffers
      localStorage.removeItem("driver_locked_bid");
      setIsRideLocked(null);
      setActiveRide(null);
      setIsConfirmModalOpen(false);
      setIsLoading(false);

      // Reload fresh metrics
      const postSync = await fetch(`${BASE_SUPABASE_URL}/drivers?id=eq.${driver.id}`, { headers: AUTH_HEADERS });
      if (postSync.ok) {
        const postData = await postSync.json();
        if (postData && postData.length > 0) {
          setDriver(postData[0]);
          localStorage.setItem("driver_session", JSON.stringify(postData[0]));
        }
      }

      alert(
        currentLanguage === 'hi'
          ? `🎉 ड्यूटी सफलतापूर्वक पूरी हुई!\n💵 एकत्रित किराया: ${finalCalculatedFareStr}\n💳 प्राइमरी रिफंड वॉलेट से कमीशन कटौती: ₹${primaryWalletDeductionCost.toFixed(2)}`
          : `🎉 Ride Duty Successful!\n💵 Fare Cash Collected: ${finalCalculatedFareStr}\n💳 Commission Deducted from Primary Wallet: ₹${primaryWalletDeductionCost.toFixed(2)}`
      );
      
      setActiveTab('earnings');
    } catch (err) {
      setIsLoading(false);
      alert('Handshake ledger computation error. Please check Supabase connectivity.');
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen pb-24 relative select-none font-sans bg-zinc-950 text-zinc-50 html-[data-theme='light']:bg-neutral-100 html-[data-theme='light']:text-neutral-900">
      
      {/* 1. Global Process loading overlay spinner */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-100000">
          <div className="flex flex-col items-center">
            <Loader2 className="text-brand animate-spin" size={48} />
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono mt-3">
              {currentLanguage === "hi" ? "कार्यवाही हो रही है..." : "Processing Ledger Data..."}
            </p>
          </div>
        </div>
      )}

      {/* 2. QR Fullscreen Scanner Overlay */}
      {isScannerOpen && isRideLocked && (
        <QRScannerPanel
          isOpen={isScannerOpen}
          targetBookingId={isRideLocked}
          onScanSuccess={handleQRScannerSuccess}
          onClose={() => setIsScannerOpen(false)}
          language={currentLanguage}
        />
      )}

      {/* 3. Reassurance double confirmation drop dialog modal */}
      {isConfirmModalOpen && isRideLocked && (
        <ConfirmationModal
          isOpen={isConfirmModalOpen}
          onConfirm={() => {
            executeFinalDeductionCalculation(isRideLocked);
          }}
          onCancel={() => setIsConfirmModalOpen(false)}
          language={currentLanguage}
        />
      )}

      {/* 4. Core Header Area bar layout */}
      <header className="sticky top-0 z-45 bg-dark-card border-b border-dark-border html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border px-5 py-3.5 flex justify-between items-center select-none shadow-sm">
        <h1 className="text-sm font-extrabold font-display tracking-widest text-brand uppercase">
          TAXI GO PARTNER
        </h1>

        <div className="flex items-center gap-2">
          {/* Duty status toggle lock button */}
          {driver && driver.is_verified && (
            <button
              onClick={handleDutyToggle}
              className={`text-[10px] font-extrabold uppercase px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-all active:scale-95
                ${isDutyOn 
                  ? 'bg-red-600 hover:bg-red-700 text-white shadow-sm' 
                  : 'bg-brand hover:bg-brand-hover text-black shadow-sm'
                }`}
            >
              <Power size={11} />
              <span>{isDutyOn ? (currentLanguage === "hi" ? "ड्यूटी ऑफ" : "Duty Off") : (currentLanguage === "hi" ? "ड्यूटी ऑन" : "Duty On")}</span>
            </button>
          )}

          {/* Menu icon button */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-1.5 rounded-lg border border-dark-border html-[data-theme='light']:border-light-border text-dark-text html-[data-theme='light']:text-light-text hover:bg-brand/10 transition-colors cursor-pointer"
          >
            <Menu size={18} />
          </button>
        </div>
      </header>

      {/* 5. Draw Slide Drawer sidebar components option */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        driver={driver}
        onLogout={handleLogout}
        currentLanguage={currentLanguage}
        onLanguageChange={handleLanguageChange}
        currentTheme={currentTheme}
        onThemeChange={handleThemeChange}
        config={adminConfig}
      />

      {/* 6. Centered operations viewport container wrapper */}
      <main className="container max-w-lg mx-auto p-4 pt-6">
        
        {/* State A: Login/Register Auth viewport if driver is session empty */}
        {!driver ? (
          <AuthCard 
            onLogin={handleLogin}
            onRegister={handleRegister}
            config={adminConfig}
            language={currentLanguage}
          />
        ) : (
          <div className="space-y-4">
            
            {/* Account Under admin verification review check block */}
            {!driver.is_verified ? (
              <div 
                className="bg-red-500/10 border border-dashed border-red-500 rounded-2xl p-6 text-center select-none max-w-md mx-auto space-y-4 shadow-lg
                  html-[data-theme='light']:bg-red-50"
              >
                <div className="w-12 h-12 mx-auto rounded-full bg-red-500/15 flex items-center justify-center border border-red-500/30 mb-2">
                  <ShieldAlert className="text-red-500" size={24} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-red-500 uppercase tracking-widest font-display mb-1.5">
                    🚨 {currentLanguage === "hi" ? "खाता समीक्षा के अधीन है" : "ACCOUNT UNDER REVIEW"}
                  </h3>
                  <p className="text-xs text-dark-muted html-[data-theme='light']:text-light-muted leading-relaxed px-1">
                    {currentLanguage === "hi"
                      ? "लाइव कार्यों को खोजने और काम शुरू करने के लिए कृपया एडमिन द्वारा आपके दस्तावेज़ों और वाहन के सत्यापन की प्रतीक्षा करें।"
                      : "Please wait for Admin approval to verify your credentials before accessing active radar jobs."}
                  </p>
                </div>

                {/* Sandbox instant verification helper button */}
                <div className="pt-3 border-t border-red-500/25">
                  <button
                    onClick={handleSandboxApproveAccount}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-[10px] tracking-wider uppercase py-2 px-3 rounded-lg transition-colors cursor-pointer"
                  >
                    🚀 Instantly Verify Account (Sandbox Testing Mode Only)
                  </button>
                </div>
              </div>
            ) : (
              
              /* Active Dashboard Screens when account is fully verified index */
              <div className="space-y-4">
                
                {/* Available city radar radar view */}
                {activeTab === 'available' && (
                  <LiveFeed
                    rides={availableJobs}
                    isDutyOn={isDutyOn}
                    onAccept={handleAcceptJob}
                    language={currentLanguage}
                  />
                )}

                {/* Active Locked task board tracker */}
                {activeTab === 'livetask' && (
                  <ActiveJob
                    ride={activeRide}
                    onOpenScanner={() => setIsScannerOpen(true)}
                    onReachDestination={() => setIsConfirmModalOpen(true)}
                    language={currentLanguage}
                  />
                )}

                {/* Earnings balances dashboard breakdown list */}
                {activeTab === 'earnings' && (
                  <EarningsPanel
                    driver={driver}
                    language={currentLanguage}
                  />
                )}

              </div>
            )}
          </div>
        )}
      </main>

      {/* 7. Bottom navigation sticky items tabs dashboard switcher */}
      {driver && driver.is_verified && (
        <nav className="fixed bottom-0 left-0 w-full h-[68px] bg-dark-card border-t border-dark-border html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border flex justify-around items-center z-40 select-none shadow-md">
          
          {/* AVAILABLE jobs feed button */}
          <button
            onClick={() => setActiveTab('available')}
            className={`flex-1 flex flex-col items-center justify-center text-[10px] font-bold tracking-wide transition-colors gap-1 cursor-pointer
              ${activeTab === 'available' 
                ? 'text-brand' 
                : 'text-dark-muted html-[data-theme=\'light\']:text-light-muted hover:text-dark-text html-[data-theme=\'light\']:hover:text-light-text'
              }`}
          >
            <Compass size={18} />
            <span>{t.navAvail}</span>
          </button>

          {/* ACTIVE tab live job buttons */}
          <button
            onClick={() => setActiveTab('livetask')}
            className={`flex-1 flex flex-col items-center justify-center text-[10px] font-bold tracking-wide transition-colors gap-1 cursor-pointer relative
              ${activeTab === 'livetask' 
                ? 'text-brand' 
                : 'text-dark-muted html-[data-theme=\'light\']:text-light-muted hover:text-dark-text html-[data-theme=\'light\']:hover:text-light-text'
              }`}
          >
            <CheckCircle2 size={18} />
            <span>{t.navJob}</span>
            {isRideLocked && (
              <span className="absolute top-1.5 right-[35%] w-2 h-2 bg-brand rounded-full animate-ping" />
            )}
          </button>

          {/* EARNINGS financial summary wallet tracker button */}
          <button
            onClick={() => setActiveTab('earnings')}
            className={`flex-1 flex flex-col items-center justify-center text-[10px] font-bold tracking-wide transition-colors gap-1 cursor-pointer
              ${activeTab === 'earnings' 
                ? 'text-brand' 
                : 'text-dark-muted html-[data-theme=\'light\']:text-light-muted hover:text-dark-text html-[data-theme=\'light\']:hover:text-light-text'
              }`}
          >
            <CreditCard size={18} />
            <span>{t.navEarn}</span>
          </button>

        </nav>
      )}

    </div>
  );
}
