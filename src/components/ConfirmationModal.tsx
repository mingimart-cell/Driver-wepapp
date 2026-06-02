/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertTriangle, ThumbsUp, X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  language: 'en' | 'hi';
}

export default function ConfirmationModal({
  isOpen,
  onConfirm,
  onCancel,
  language
}: ConfirmationModalProps) {
  if (!isOpen) return null;
  const isHi = language === 'hi';

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-dark-card border border-dark-border rounded-2xl max-w-[390px] w-full p-6 text-center shadow-2xl animate-in fade-in zoom-in-95 duration-200
        html-[data-theme='light']:bg-light-card html-[data-theme='light']:border-light-border">
        
        {/* Visual Header Warning Icon */}
        <div className="mx-auto w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20 mb-4 animate-[bounce_1s_infinite]">
          <AlertTriangle className="text-yellow-500" size={24} />
        </div>

        {/* Title */}
        <h3 className="text-base font-extrabold text-yellow-500 uppercase tracking-wider font-display mb-2.5">
          {isHi ? '🚨 सत्यापन जाँच' : '🚨 Verification Check'}
        </h3>

        {/* Message */}
        <p className="text-sm text-dark-text html-[data-theme='light']:text-light-text leading-relaxed mb-6 font-medium">
          {isHi
            ? 'क्या आप सुनिश्चित हैं कि सवारी/वितरण सामान उसके अंतिम गंतव्य तक सुरक्षित पहुंच गया है? कमीशन की कटौती की जाएगी।'
            : 'Are you sure the passenger or delivery item has safely dropped at the exact location? System commission will be deducted from your primary wallet.'}
        </p>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onCancel}
            className="py-3 px-4 bg-dark-input hover:bg-dark-input/80 border border-dark-border text-dark-text font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer
              html-[data-theme='light']:bg-light-input html-[data-theme='light']:border-light-border html-[data-theme='light']:text-light-text flex items-center justify-center gap-1.5"
          >
            <X size={14} className="text-red-500" />
            <span>{isHi ? 'रद्द करें' : 'NO, CANCEL'}</span>
          </button>
          <button
            onClick={onConfirm}
            className="py-3 px-4 bg-brand hover:bg-brand-hover text-black font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <ThumbsUp size={14} />
            <span>{isHi ? 'हाँ, पुष्टि करें' : 'YES, CONFIRM'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
