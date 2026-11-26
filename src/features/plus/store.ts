import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Linking, Platform } from 'react-native';
import Purchases, { PURCHASES_ERROR_CODE, type PurchasesPackage } from 'react-native-purchases';

import { env } from '@/lib/config';

/**
 * The App Store / Google Play side of Studdle+, through RevenueCat (SP7).
 * This only BUYS. Whether you have Plus comes from our server (get_my_plus), which
 * RevenueCat updates through the plus-webhook Edge Function.
 */

export type StoreState = 'ready' | 'no_key' | 'expo_go' | 'web';

/** Can this build sell Plus? Expo Go runs RevenueCat in a mock mode, and web has no stores. */
export function storeState(): StoreState {
  if (Platform.OS === 'web') return 'web';
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) return 'expo_go';
  const key = Platform.OS === 'ios' ? env.revenueCatIosKey : env.revenueCatAndroidKey;
  return key ? 'ready' : 'no_key';
}

let connectedUser: string | null = null;

/** Connects RevenueCat as this Supabase user (its app_user_id = our user id; the webhook relies on it). */
export async function connectStore(userId: string): Promise<boolean> {
  if (storeState() !== 'ready') return false;
  if (connectedUser === userId) return true;
  if (connectedUser === null) {
    const apiKey = Platform.OS === 'ios' ? env.revenueCatIosKey : env.revenueCatAndroidKey;
    Purchases.configure({ apiKey, appUserID: userId });
  } else {
    await Purchases.logIn(userId);
  }
  connectedUser = userId;
  return true;
}

export type PlusOffer = { period: 'yearly' | 'monthly'; price: string; pkg: PurchasesPackage };

/** The yearly + monthly packages of the current offering, with store-localized prices. */
export async function fetchOffers(): Promise<PlusOffer[]> {
  const current = (await Purchases.getOfferings()).current;
  const offers: PlusOffer[] = [];
  if (current?.annual)
    offers.push({ period: 'yearly', price: current.annual.product.priceString, pkg: current.annual });
  if (current?.monthly)
    offers.push({ period: 'monthly', price: current.monthly.product.priceString, pkg: current.monthly });
  return offers;
}

export type BuyResult = 'ok' | 'cancelled' | 'failed';

function isCancel(e: unknown): boolean {
  const err = e as { code?: string; userCancelled?: boolean | null };
  return err?.userCancelled === true || err?.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR;
}

export async function buy(offer: PlusOffer): Promise<BuyResult> {
  try {
    await Purchases.purchasePackage(offer.pkg);
    return 'ok';
  } catch (e) {
    return isCancel(e) ? 'cancelled' : 'failed';
  }
}

/** "Restore purchases" (required by Apple): re-links store purchases to this account. */
export async function restore(): Promise<'ok' | 'failed'> {
  try {
    await Purchases.restorePurchases();
    return 'ok';
  } catch {
    return 'failed';
  }
}

/** Opens the store's own "manage / cancel subscription" page. */
export async function openManageSubscription(): Promise<void> {
  try {
    if (Platform.OS === 'ios') return await Purchases.showManageSubscriptions();
    const url = (await Purchases.getCustomerInfo()).managementURL;
    await Linking.openURL(url ?? 'https://play.google.com/store/account/subscriptions');
  } catch {
    await Linking.openURL(
      Platform.OS === 'ios'
        ? 'https://apps.apple.com/account/subscriptions'
        : 'https://play.google.com/store/account/subscriptions',
    );
  }
}
