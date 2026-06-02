/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LanguageDictionary } from './types.js';

export const BASE_SUPABASE_URL = "https://kcwadsdemnpnirpovzat.supabase.co/rest/v1";

export const AUTH_HEADERS = {
  "Content-Type": "application/json",
  "apikey": "sb_publishable_kV-STeOKtd6VS2HUtzIw_A_ECbfXxKM",
  "Authorization": "Bearer sb_publishable_kV-STeOKtd6VS2HUtzIw_A_ECbfXxKM",
  "Prefer": "return=representation"
};

export const langDictionary: Record<'en' | 'hi', LanguageDictionary> = {
  en: {
    availTitle: "📡 Live Available Feed Radar",
    activeJobTitle: "Active Locked Job Task",
    earningTitle: "My Wallet & History",
    pastJobs: "📊 Completed Task Ledger",
    navAvail: "Available",
    navJob: "Live Job",
    navEarn: "Earnings",
    scanBtn: "📷 SCAN CUSTOMER QR TO START",
    reachBtn: "📍 REACHED DESTINATION TARGET",
    walletLbl: "💼 My Earning Balance",
    todayLbl: "☀️ Today's Income",
    weekLbl: "🗓️ Weekly Income",
    primaryWalletLbl: "💳 Primary Wallet (Recharge)",
    lowBalanceAlert: "⚠️ Access Denied! Your Primary Wallet balance is below the required minimum limit. Please contact Admin to recharge.",
    dutyOnBtn: "🟢 Duty On",
    dutyOffBtn: "🔴 Duty Off",
    dutyTurnOnPrompt: "Please click 'Duty On' from header to search available tasks city radar."
  },
  hi: {
    availTitle: "📡 लाइव फीड राडार (उपलब्ध कार्य)",
    activeJobTitle: "सक्रिय लॉक्ड टास्क",
    earningTitle: "मेरा वॉलेट और इतिहास",
    pastJobs: "📊 पूर्ण किए गए कार्यों का बहीखाता",
    navAvail: "उपलब्ध",
    navJob: "लाइव जॉब",
    navEarn: "कमाई",
    scanBtn: "📷 यात्रा शुरू करने के लिए QR स्कैन करें",
    reachBtn: "📍 गंतव्य स्थान पर पहुंच गए",
    walletLbl: "💼 कमाई का बैलेंस",
    todayLbl: "☀️ आज की आय",
    weekLbl: "🗓️ साप्ताहिक आय",
    primaryWalletLbl: "💳 प्राइमरी वॉलेट (रिचार्ज)",
    lowBalanceAlert: "⚠️ प्रवेश निषेध! आपके प्राइमरी वॉलेट का बैलेंस न्यूनतम सीमा से कम है। कृपया रिचार्ज के लिए एडमिन से संपर्क करें।",
    dutyOnBtn: "🟢 ड्यूटी ऑन करें",
    dutyOffBtn: "🔴 ड्यूटी ऑफ करें",
    dutyTurnOnPrompt: "लाइव फीड राडार देखने के लिए कृपया ऊपर हेडर से ड्यूटी ऑन करें।"
  }
};
