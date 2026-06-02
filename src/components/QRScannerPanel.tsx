/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Camera, X, RefreshCw, Sparkles, Send } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';

interface QRScannerPanelProps {
  isOpen: boolean;
  targetBookingId: string;
  onScanSuccess: (decodedText: string) => Promise<void>;
  onClose: () => void;
  language: 'en' | 'hi';
}

export default function QRScannerPanel({
  isOpen,
  targetBookingId,
  onScanSuccess,
  onClose,
  language
}: QRScannerPanelProps) {
  const isHi = language === 'hi';
  const scannerContainerId = 'react-camera-view-element';
  const qrScannerRef = useRef<Html5Qrcode | null>(null);
  
  const [initError, setInitError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [useSimulated, setUseSimulated] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    // Reset state
    setInitError(null);
    setIsScanning(false);
    setManualCode('');

    const startCamera = async () => {
      try {
        // Clear any old instances
        if (qrScannerRef.current) {
          try {
            await qrScannerRef.current.clear();
          } catch (e) {}
        }

        const scanner = new Html5Qrcode(scannerContainerId);
        qrScannerRef.current = scanner;

        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 220, height: 220 },
            aspectRatio: 1.0,
          },
          async (decodedText) => {
            // Success!
            await handleDecodedResult(decodedText);
          },
          () => {
            // Quiet debug errors
          }
        );

        setIsScanning(true);
      } catch (err: any) {
        console.warn('Camera initiation failed, displaying manual fallback options:', err);
        setInitError(err?.message || 'Camera blocked or unsupported in this sandbox.');
      }
    };

    // Delay initialization slightly to let the modal mount fully
    const timer = setTimeout(() => {
      startCamera();
    }, 400);

    return () => {
      clearTimeout(timer);
      const stopCamera = async () => {
        if (qrScannerRef.current) {
          try {
            if (qrScannerRef.current.isScanning) {
              await qrScannerRef.current.stop();
            }
          } catch (e) {
            console.log('Scanner did not active stop securely.');
          }
          qrScannerRef.current = null;
        }
      };
      stopCamera();
    };
  }, [isOpen]);

  const handleDecodedResult = async (code: string) => {
    const cleanedCode = code.trim();
    if (cleanedCode === targetBookingId.trim()) {
      // Clean up scanning is handled by useEffect unmount, but stop immediately for overlay
      if (qrScannerRef.current?.isScanning) {
        try { await qrScannerRef.current.stop(); } catch(e){}
      }
      await onScanSuccess(cleanedCode);
    } else {
      alert(
        isHi 
          ? '✕ गलत टिकट क्यूआर! कृपया राइडर का सही टिकट स्कैन करें।' 
          : "✕ Wrong Ticket QR! Please scan customer's correct ticket QR code."
      );
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleDecodedResult(manualCode);
  };

  const handleAutoSimulate = () => {
    setManualCode(targetBookingId);
    setUseSimulated(true);
    setTimeout(() => {
      handleDecodedResult(targetBookingId);
    }, 600);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col justify-between p-6 overflow-y-auto">
      {/* Header */}
      <div className="bg-dark-card border border-dark-border html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border px-4 py-3 rounded-xl shadow-lg text-center font-display font-bold text-sm tracking-widest text-brand uppercase flex justify-between items-center">
        <span className="flex items-center gap-2">
          <Camera size={18} className="animate-pulse" />
          {isHi ? '📷 क्यूआर टिकट स्कैनर' : '📷 Customer QR Ticket Scanner'}
        </span>
        <button 
          onClick={onClose}
          className="text-red-500 hover:text-red-400 p-1 rounded-lg animate-none shrink-0"
        >
          <X size={20} />
        </button>
      </div>

      {/* Main scanner viewport wrapper */}
      <div className="my-8 flex flex-col items-center justify-center space-y-6 max-w-sm mx-auto w-full">
        <div className="relative w-full aspect-square max-w-[280px] border-4 border-dashed border-brand rounded-2xl overflow-hidden bg-neutral-900 shadow-2xl flex items-center justify-center">
          {/* Active scanning elements */}
          <div id={scannerContainerId} className="w-full h-full" />

          {/* Fallback state if camera fails to initialize */}
          {initError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 bg-zinc-950/90 text-sm">
              <Camera size={40} className="text-zinc-500 mb-2" />
              <p className="text-zinc-300 font-medium mb-1">
                {isHi ? 'कैमरा लोड करने में असमर्थ' : 'Camera Access Restricted'}
              </p>
              <p className="text-xs text-zinc-500 leading-relaxed px-2">
                {isHi 
                  ? 'सैंडबॉक्स में कैमरा अनुपलब्ध है। कृपया नीचे वैकल्पिक तरीकों का उपयोग करें।' 
                  : 'Camera permission blocked. Use the manual simulation features below.'}
              </p>
            </div>
          )}

          {/* Scanning Sweep laser Line decoration */}
          {isScanning && (
            <div className="absolute left-0 top-0 w-full h-0.5 bg-brand animate-[bounce_2s_infinite] shadow-[0_0_12px_#22c55e] pointer-events-none" />
          )}
        </div>

        {/* Informational Guidance */}
        <div className="text-center">
          <p className="text-xs text-zinc-400 font-mono">
            {isHi ? 'प्रत्याशित बुकिंग आईडी:' : 'EXPECTED BOOKING ID:'}
          </p>
          <p className="text-brand font-mono font-bold tracking-wider text-base mt-1">
            BK-{targetBookingId.substring(0, 8).toUpperCase()}
          </p>
        </div>

        {/* Sandbox Dev Options fallbacks */}
        <div className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-4">
          <div className="text-center border-b border-zinc-800 pb-2.5">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
              ⚡ Sandbox Dev Simulation Option
            </span>
          </div>

          {/* Quick Simulation trigger */}
          <button
            type="button"
            onClick={handleAutoSimulate}
            className="w-full py-2.5 px-4 bg-brand/10 hover:bg-brand/20 border border-brand/20 rounded-xl text-brand text-xs font-bold uppercase transition-all flex items-center justify-center gap-2"
          >
            <Sparkles size={14} className={useSimulated ? 'animate-spin' : ''} />
            {isHi ? 'स्वचालन टिकट सिम्युलेशन' : 'Simulate Scanned Correct Ticket'}
          </button>

          {/* Manual Entry */}
          <form onSubmit={handleManualSubmit} className="space-y-2">
            <label className="block text-[10px] text-zinc-400 uppercase tracking-wider font-semibold font-mono">
              {isHi ? 'या मैन्युअल रूप से दर्ज आईडी:' : 'OR ENTER ID MANUALLY:'}
            </label>
            <div className="relative flex">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="BK-XXXXXX..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2 pl-3 pr-10 text-xs font-mono text-zinc-200 outline-none focus:border-brand"
              />
              <button
                type="submit"
                className="absolute right-1 top-1 bottom-1 px-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-lg transition-colors flex items-center justify-center"
              >
                <Send size={12} />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Footer cancel button */}
      <button
        onClick={onClose}
        className="w-full max-w-sm mx-auto py-4 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl tracking-wider uppercase transition-colors"
      >
        ✕ {isHi ? 'स्कैनर बंद करें' : 'Close Scanner'}
      </button>
    </div>
  );
}
