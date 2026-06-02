/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Driver {
  id: string;
  created_at?: string;
  driver_name: string;
  vehicle_no: string;
  phone: string;
  password?: string;
  is_available?: boolean;
  is_verified: boolean;
  primary_wallet: number;
  wallet_balance?: number;
  today_earning?: number;
  weekly_earning?: number;
  latitude?: number;
  longitude?: number;
}

export interface Ride {
  id: string;
  created_at?: string;
  user_name: string;
  pickup_location: string;
  drop_location: string;
  pickup_lat?: number;
  pickup_lon?: number;
  drop_lat?: number;
  drop_lon?: number;
  distance?: string;
  duration?: string;
  fare: string;
  status: 'Pending' | 'Accepted' | 'Started' | 'Completed';
  driver_id?: string | null;
}

export interface PriceSettings {
  id?: number;
  min_wallet_limit?: number;
  deduction_mode?: 'Flat' | 'Percentage';
  deduction_value?: number;
  base_fare?: number;
  per_km_fare?: number;
  url_mission?: string;
  url_how_it_works?: string;
  url_terms?: string;
  url_help?: string;
  url_download_app?: string;
}

export interface UserProfile {
  name: string;
  phone: string;
}

export type Language = 'en' | 'hi';

export interface LanguageDictionary {
  availTitle: string;
  activeJobTitle: string;
  earningTitle: string;
  pastJobs: string;
  navAvail: string;
  navJob: string;
  navEarn: string;
  scanBtn: string;
  reachBtn: string;
  walletLbl: string;
  todayLbl: string;
  weekLbl: string;
  primaryWalletLbl: string;
  lowBalanceAlert: string;
  dutyOnBtn: string;
  dutyOffBtn: string;
  dutyTurnOnPrompt: string;
}
