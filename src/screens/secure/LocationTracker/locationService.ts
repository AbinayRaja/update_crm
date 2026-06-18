import { Platform, PermissionsAndroid } from 'react-native';
import Geolocation from '@react-native-community/geolocation';

// ─── Permission ─────────────────────────────────────────────────────────────
export const requestLocationPermission = async () => {
    if (Platform.OS === 'ios') return true;

    try {
        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            {
                title: 'Location Permission',
                message: 'This app needs access to your location for check-in.',
                buttonNeutral: 'Ask Me Later',
                buttonNegative: 'Cancel',
                buttonPositive: 'OK',
            },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
        console.warn('Permission error:', err);
        return false;
    }
};

// ─── Fetch current location (accurate single fix) ─────────────────────────
export const fetchLocation = () => {
    return new Promise((resolve, reject) => {
        Geolocation.getCurrentPosition(
            position => resolve(position.coords),
            error => {
                // Fallback: lower accuracy
                Geolocation.getCurrentPosition(
                    pos => resolve(pos.coords),
                    err => reject(err),
                    { enableHighAccuracy: false, timeout: 20000, maximumAge: 10000 },
                );
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 },
        );
    });
};

// ─── Address from coordinates ─────────────────────────────────────────────
export const getAddressFromCoords = async (latitude, longitude) => {
    try {
        const response = await fetch(
            `https://test.yourfarm.co.in/v1/admin/address/coordinates?latitude=${latitude}&longitude=${longitude}`,
            {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    Authorization: '7KIAIMQZ25XTQMM7XIYWA',
                },
            },
        );
        if (!response.ok) return { data: null };
        const json = await response.json();
        return json && typeof json === 'object' ? json : { data: null };
    } catch (error) {
        console.error('Address fetch error:', error);
        return { data: null };
    }
};

// ─── Road route via OSRM (free, no API key needed) ───────────────────────
export const getRoadRoute = async (originLat, originLng, destLat, destLng) => {
    try {
        const url =
            `https://router.project-osrm.org/route/v1/driving/` +
            `${originLng},${originLat};${destLng},${destLat}` +
            `?overview=full&geometries=polyline`;

        const response = await fetch(url);
        const json = await response.json();

        if (!json.routes || json.routes.length === 0) return null;

        const route = json.routes[0];
        return {
            distanceKm: route.distance / 1000,
            durationMin: route.duration / 60,
            geometry: route.geometry,
        };
    } catch (error) {
        return null;
    }
};

// ─── Continuous background tracking (20 minutes interval) ────────────────
// FIX: Changed from distance-based (20m) to time-based (20 min = 1200000ms)
// This ensures location is saved every 20 minutes as required.

let _trackingWatchId = null;
let _intervalTimer = null;

export const startTracking = (onNewLocation, intervalMs = 20 * 60 * 1000) => {
    // Clear any existing tracking
    if (_trackingWatchId !== null) {
        Geolocation.clearWatch(_trackingWatchId);
        _trackingWatchId = null;
    }
    if (_intervalTimer !== null) {
        clearInterval(_intervalTimer);
        _intervalTimer = null;
    }

    // Helper to fetch and emit a location point
    const captureLocation = () => {
        Geolocation.getCurrentPosition(
            position => {
                onNewLocation(position.coords, new Date().toISOString());
            },
            error => {
                // Fallback to lower accuracy
                Geolocation.getCurrentPosition(
                    pos => onNewLocation(pos.coords, new Date().toISOString()),
                    { enableHighAccuracy: false, timeout: 20000, maximumAge: 30000 },
                );
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
        );
    };

    // Capture immediately on start, then every intervalMs (20 min)
    captureLocation();
    _intervalTimer = setInterval(captureLocation, intervalMs);

    // Return stop function
    return () => {
        if (_trackingWatchId !== null) {
            Geolocation.clearWatch(_trackingWatchId);
            _trackingWatchId = null;
        }
        if (_intervalTimer !== null) {
            clearInterval(_intervalTimer);
            _intervalTimer = null;
        }
    };
};

export const stopTracking = () => {
    if (_trackingWatchId !== null) {
        Geolocation.clearWatch(_trackingWatchId);
        _trackingWatchId = null;
    }
    if (_intervalTimer !== null) {
        clearInterval(_intervalTimer);
        _intervalTimer = null;
    }
};

// ─── Time difference ──────────────────────────────────────────────────────
export const calculateTimeDifference = (startISO, endISO) => {
    const start = new Date(startISO).getTime();
    const end = new Date(endISO).getTime();
    const diffMs = Math.max(0, end - start);
    const totalMinutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return { hours, minutes };
};

// ─── Haversine formula (straight-line distance) ───────────────────────────
export const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const toRad = v => (v * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// ─── Total path distance ──────────────────────────────────────────────────
export const calculateTotalDistance = points => {
    if (!points || points.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < points.length; i++) {
        total += calculateDistanceKm(
            points[i - 1].latitude,
            points[i - 1].longitude,
            points[i].latitude,
            points[i].longitude,
        );
    }
    return Math.round(total * 100) / 100;
};