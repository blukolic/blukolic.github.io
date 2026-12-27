// Platform abstraction: guarantees blukolic.github.io web is 100% ad-free
// while providing clean hooks for Capacitor iOS ads & Remove Ads IAP later.
export const Platform = {
  isNativeIOS() {
    return Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.getPlatform() === 'ios');
  },
  adsEnabled() {
    // Web (blukolic.github.io) is always ad-free.
    if (!this.isNativeIOS()) return false;
    return localStorage.getItem('ziglo_remove_ads') !== '1';
  },
  onRunFinished() {
    // Hook for future Capacitor AdMob interstitial between runs on iOS only
    if (this.adsEnabled() && window.ZigloNativeAds?.maybeShowInterstitial) {
      window.ZigloNativeAds.maybeShowInterstitial();
    }
  },
  haptic(style = 'light') {
    if (navigator.vibrate) {
      navigator.vibrate(style === 'heavy' ? 28 : 12);
    }
  }
};
