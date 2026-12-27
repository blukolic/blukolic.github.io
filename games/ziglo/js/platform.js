// Unified Platform Bridge for Web (blukolic.github.io), Native iOS (WKWebView), and Native Android (WebView)
// Web is ALWAYS 100% ad-free. Native iOS/Android hook into AdMob + StoreKit 2 / Play Billing + Taptic Haptics.

const AD_FREE_KEY = 'ziglo_vip_ad_free';

function postIOS(action, payload = {}) {
  try {
    window.webkit?.messageHandlers?.zigloNative?.postMessage({ action, ...payload });
    return true;
  } catch (_) {
    return false;
  }
}

export const Platform = {
  isNativeIOS() {
    return Boolean(window.webkit?.messageHandlers?.zigloNative);
  },
  isNativeAndroid() {
    return Boolean(window.ZigloAndroid);
  },
  isNativeApp() {
    return this.isNativeIOS() || this.isNativeAndroid();
  },
  isAdFree() {
    if (!this.isNativeApp()) return true; // blukolic.github.io is always ad-free
    return localStorage.getItem(AD_FREE_KEY) === '1';
  },
  setAdFree(val) {
    localStorage.setItem(AD_FREE_KEY, val ? '1' : '0');
    window.dispatchEvent(new CustomEvent('ziglo:adfree-changed', { detail: { adFree: Boolean(val) } }));
  },
  onRunFinished() {
    if (this.isAdFree()) return;
    if (this.isNativeIOS()) postIOS('runFinished');
    else if (this.isNativeAndroid()) window.ZigloAndroid.onRunFinished?.();
  },
  purchaseRemoveAds() {
    if (this.isNativeIOS()) postIOS('purchaseRemoveAds');
    else if (this.isNativeAndroid()) window.ZigloAndroid.purchaseRemoveAds?.();
  },
  restorePurchases() {
    if (this.isNativeIOS()) postIOS('restorePurchases');
    else if (this.isNativeAndroid()) window.ZigloAndroid.restorePurchases?.();
  },
  haptic(style = 'light') {
    if (this.isNativeIOS()) {
      postIOS('haptic', { style });
      return;
    }
    if (this.isNativeAndroid()) {
      window.ZigloAndroid.haptic?.(style);
      return;
    }
    if (navigator.vibrate) {
      navigator.vibrate(style === 'heavy' ? 28 : style === 'success' ? [15, 30, 20] : 12);
    }
  }
};

// Native Swift / Kotlin callback hook when StoreKit 2 / Play Billing confirms Ad-Free VIP
window.__zigloSetAdFree = (isVip) => {
  Platform.setAdFree(Boolean(isVip));
};
