/**
 * Opens Google Maps directions from the user's real GPS location to a destination.
 * Falls back to destination-only if geolocation is denied or times out.
 */
export function navigateTo(destLat: number, destLng: number) {
  if (!navigator.geolocation) {
    // No geolocation support — open with destination only
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}`, '_blank');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const originLat = pos.coords.latitude;
      const originLng = pos.coords.longitude;
      window.open(
        `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}`,
        '_blank'
      );
    },
    () => {
      // Permission denied or error — fall back to destination only
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}`, '_blank');
    },
    { enableHighAccuracy: true, timeout: 5000 }
  );
}

/**
 * Opens Google Maps search for a place name (when coordinates aren't available).
 */
export function navigateToName(name: string) {
  window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`, '_blank');
}
