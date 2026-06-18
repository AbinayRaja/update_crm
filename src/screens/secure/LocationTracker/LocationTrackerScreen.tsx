import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    PermissionsAndroid,
    Platform,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import MapView, {
    Callout,
    LatLng,
    Marker,
    Polyline,
    PROVIDER_GOOGLE,
} from 'react-native-maps';
import { connect } from 'react-redux';
import { Navigation } from 'react-native-navigation';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import moment from 'moment';

import styles, { AGENT_COLORS } from './StyleSheet';
import {
    FSOAgent,
    LocationPoint,
    fetchLocationsForDate,
    startHourlyTracking,
    stopHourlyTracking,
} from './locationService';

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
interface Props {
    componentId: string;
    authData: {
        data: {
            id: number;
            name: string;
            role: string;
            web_admin_role: string;
            mobile_no: string;
        };
    };
}

// Haversine distance between two lat/lng points (in km)
const haversineKm = (a: LatLng, b: LatLng): number => {
    const R = 6371;
    const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
    const dLng = ((b.longitude - a.longitude) * Math.PI) / 180;
    const sin_dLat = Math.sin(dLat / 2);
    const sin_dLng = Math.sin(dLng / 2);
    const h =
        sin_dLat * sin_dLat +
        Math.cos((a.latitude * Math.PI) / 180) *
        Math.cos((b.latitude * Math.PI) / 180) *
        sin_dLng *
        sin_dLng;
    return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const totalKm = (points: LocationPoint[]): number => {
    if (points.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < points.length; i++) {
        total += haversineKm(
            { latitude: points[i - 1].latitude, longitude: points[i - 1].longitude },
            { latitude: points[i].latitude, longitude: points[i].longitude },
        );
    }
    return Math.round(total * 10) / 10;
};

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────
const LocationTrackerScreen: React.FC<Props> = ({ componentId, authData }) => {
    const user = authData?.data;
    const isSM = user?.web_admin_role?.toUpperCase() === 'SM';
    const isFSO = user?.web_admin_role?.toUpperCase() === 'FSO';

    // ── State ──────────────────────────────────
    const [selectedDate, setSelectedDate] = useState<string>(
        moment().format('YYYY-MM-DD'),
    );
    const [isDatePickerVisible, setDatePickerVisible] = useState(false);
    const [agents, setAgents] = useState<FSOAgent[]>([]);
    const [selectedAgentId, setSelectedAgentId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const mapRef = useRef<MapView>(null);

    // ── Request location permission ─────────────
    const requestLocationPermission = useCallback(async (): Promise<boolean> => {
        if (Platform.OS === 'android') {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                {
                    title: 'Location Permission',
                    message: 'YourFarm needs location access to track field visits.',
                    buttonPositive: 'Allow',
                    buttonNegative: 'Deny',
                },
            );
            return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
        return true;
    }, []);

    // ── Load locations from backend ─────────────
    const loadLocations = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // FSO: fetch only own data; SM: fetch all FSOs
            const data = await fetchLocationsForDate(
                selectedDate,
                isFSO ? user?.id : undefined,
            );
            setAgents(data);

            // Default selection
            if (data.length > 0) {
                if (isSM) {
                    // SM: select first agent by default
                    setSelectedAgentId(prev => prev ?? data[0].id);
                } else {
                    // FSO: always their own
                    setSelectedAgentId(user?.id ?? null);
                }
            }
        } catch (e: any) {
            setError(e?.message || 'Failed to load locations');
        } finally {
            setLoading(false);
        }
    }, [selectedDate, isFSO, isSM, user?.id]);

    // ── Start background tracking for FSO ───────
    useEffect(() => {
        if (isFSO) {
            requestLocationPermission().then(granted => {
                if (granted) startHourlyTracking();
                else Alert.alert('Permission Denied', 'Location permission is required for tracking.');
            });
            return () => stopHourlyTracking();
        }
    }, [isFSO, requestLocationPermission]);

    // ── Load on date change ──────────────────────
    useEffect(() => {
        loadLocations();
    }, [loadLocations]);

    // ── Computed: active agent's data ───────────
    const activeAgent = useMemo(
        () => agents.find(a => a.id === selectedAgentId) ?? null,
        [agents, selectedAgentId],
    );

    // SM mode: show all agents OR selected agent
    // For polyline clarity, show only selected agent's route
    const displayAgents = useMemo(() => {
        if (!isSM) return activeAgent ? [activeAgent] : [];
        // Show all agents but highlight selected
        return agents;
    }, [isSM, agents, activeAgent]);

    // ── Fit map to markers ───────────────────────
    useEffect(() => {
        if (!activeAgent?.locations?.length) return;
        const coords = activeAgent.locations.map(l => ({
            latitude: l.latitude,
            longitude: l.longitude,
        }));
        setTimeout(() => {
            mapRef.current?.fitToCoordinates(coords, {
                edgePadding: { top: 60, right: 60, bottom: 80, left: 60 },
                animated: true,
            });
        }, 500);
    }, [activeAgent]);

    // ── Stats for selected agent ─────────────────
    const stats = useMemo(() => {
        const locs = activeAgent?.locations ?? [];
        const km = totalKm(locs);
        const sorted = [...locs].sort(
            (a, b) =>
                new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime(),
        );
        return {
            stops: locs.length,
            km,
            firstPing: sorted[0]
                ? moment(sorted[0].recorded_at).format('HH:mm')
                : '--',
            lastPing: sorted[sorted.length - 1]
                ? moment(sorted[sorted.length - 1].recorded_at).format('HH:mm')
                : '--',
        };
    }, [activeAgent]);

    // ── Date picker ──────────────────────────────
    const handleDateConfirm = (date: Date) => {
        setSelectedDate(moment(date).format('YYYY-MM-DD'));
        setDatePickerVisible(false);
    };

    // ── Agent chip colors ────────────────────────
    const agentColor = (agentId: number): string => {
        const idx = agents.findIndex(a => a.id === agentId);
        return AGENT_COLORS[idx % AGENT_COLORS.length];
    };

    // ── Initial region (Coimbatore default) ──────
    const initialRegion = {
        latitude: 11.0168,
        longitude: 76.9558,
        latitudeDelta: 0.3,
        longitudeDelta: 0.3,
    };

    // ─────────────────────────────────────────────
    // Render
    // ─────────────────────────────────────────────
    return (
        <View style={styles.container}>
            {/* ── Header ── */}
            {/* <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => Navigation.pop(componentId)}>
                    <MaterialIcons name="arrow-back" size={22} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {isSM ? 'Team Location Tracker' : 'My Route'}
                </Text>
                <Text style={styles.headerSubtitle}>8 AM – 8 PM</Text>
            </View> */}

            {/* ── Date Picker Bar ── */}
            <View style={styles.dateBar}>
                <Text style={styles.dateLabel}>
                    {moment(selectedDate).isSame(moment(), 'day')
                        ? 'Today'
                        : moment(selectedDate).format('DD MMM YYYY')}
                </Text>
                <TouchableOpacity
                    style={styles.datePickerBtn}
                    onPress={() => setDatePickerVisible(true)}>
                    <MaterialIcons name="calendar-today" size={14} color="#2E7D32" />
                    <Text style={styles.datePickerText}>
                        {moment(selectedDate).format('DD MMM YYYY')}
                    </Text>
                </TouchableOpacity>
                <DateTimePickerModal
                    isVisible={isDatePickerVisible}
                    mode="date"
                    maximumDate={new Date()}
                    onConfirm={handleDateConfirm}
                    onCancel={() => setDatePickerVisible(false)}
                />
            </View>

            {/* ── SM: Agent selector chips ── */}
            {isSM && agents.length > 0 && (
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.agentScrollWrap}
                    contentContainerStyle={{ paddingRight: 10 }}>
                    {agents.map((agent, idx) => {
                        const color = AGENT_COLORS[idx % AGENT_COLORS.length];
                        const isActive = selectedAgentId === agent.id;
                        return (
                            <TouchableOpacity
                                key={agent.id}
                                style={[styles.agentChip, isActive && styles.agentChipActive]}
                                onPress={() => setSelectedAgentId(agent.id)}>
                                <View
                                    style={[
                                        styles.agentDot,
                                        { backgroundColor: isActive ? color : 'rgba(255,255,255,0.6)' },
                                    ]}
                                />
                                <Text
                                    style={[
                                        styles.agentChipText,
                                        isActive && styles.agentChipTextActive,
                                    ]}>
                                    {agent.name}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            )}

            {/* ── Error Banner ── */}
            {error && (
                <View style={styles.errorBanner}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}

            {/* ── Map / Loading / Empty ── */}
            {loading ? (
                <View style={styles.loadingWrap}>
                    <ActivityIndicator size="large" color="#2E7D32" />
                    <Text style={styles.loadingText}>Loading route data...</Text>
                </View>
            ) : agents.length === 0 ? (
                <View style={styles.emptyWrap}>
                    <MaterialIcons name="location-off" size={48} color="#BDBDBD" />
                    <Text style={styles.emptyTitle}>No location data</Text>
                    <Text style={styles.emptySubtitle}>
                        {isFSO
                            ? 'Your location is tracked automatically from 8 AM to 8 PM.'
                            : 'No FSO has tracked locations for this date.'}
                    </Text>
                </View>
            ) : (
                <View style={styles.mapContainer}>
                    <MapView
                        ref={mapRef}
                        style={styles.map}
                        provider={PROVIDER_GOOGLE}
                        initialRegion={initialRegion}
                        showsUserLocation={isFSO}
                        showsMyLocationButton={isFSO}
                        showsCompass
                        showsScale>
                        {/*
             * Render each agent's route.
             * SM sees all agents (but highlights selected).
             * FSO sees only self.
             */}
                        {displayAgents.map((agent, agentIdx) => {
                            const color = agentColor(agent.id);
                            const locs = [...agent.locations].sort(
                                (a, b) =>
                                    new Date(a.recorded_at).getTime() -
                                    new Date(b.recorded_at).getTime(),
                            );
                            const coords: LatLng[] = locs.map(l => ({
                                latitude: l.latitude,
                                longitude: l.longitude,
                            }));
                            const isSelected = agent.id === selectedAgentId;
                            const lineOpacity = isSM ? (isSelected ? 1 : 0.35) : 1;

                            return (
                                <React.Fragment key={agent.id}>
                                    {/* ── Polyline route ── */}
                                    {coords.length > 1 && (
                                        <Polyline
                                            coordinates={coords}
                                            strokeColor={color}
                                            strokeWidth={isSelected ? 4 : 2}
                                            geodesic
                                            lineDashPattern={isSelected ? undefined : [6, 4]}
                                            style={{ opacity: lineOpacity }}
                                        />
                                    )}

                                    {/* ── Location markers ── */}
                                    {locs.map((loc, stopIdx) => {
                                        const isLastStop = stopIdx === locs.length - 1;
                                        const stopNum = loc.stop_number ?? stopIdx + 1;
                                        const time = moment(loc.recorded_at).format('hh:mm A');
                                        const markerColor = isLastStop ? '#F57F17' : color;

                                        return (
                                            <Marker
                                                key={`${agent.id}-${loc.id ?? stopIdx}`}
                                                coordinate={{
                                                    latitude: loc.latitude,
                                                    longitude: loc.longitude,
                                                }}
                                                anchor={{ x: 0.5, y: 0.5 }}
                                                pinColor={markerColor}>
                                                {/*
                         * Custom marker: circle with stop number
                         * Tap it → Callout appears with location name, time, agent
                         */}
                                                <View
                                                    style={{
                                                        width: isLastStop ? 28 : 24,
                                                        height: isLastStop ? 28 : 24,
                                                        borderRadius: isLastStop ? 14 : 12,
                                                        backgroundColor: markerColor,
                                                        borderWidth: 2,
                                                        borderColor: '#FFFFFF',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        elevation: 4,
                                                    }}>
                                                    <Text
                                                        style={{
                                                            color: '#FFFFFF',
                                                            fontSize: isLastStop ? 10 : 9,
                                                            fontWeight: '700',
                                                        }}>
                                                        {isLastStop ? '★' : stopNum}
                                                    </Text>
                                                </View>

                                                {/* ── Callout popup on tap/hover ── */}
                                                <Callout tooltip={false} style={styles.calloutWrap}>
                                                    <View>
                                                        <Text style={styles.calloutStop}>
                                                            {isLastStop ? 'Current Position' : `Stop #${stopNum}`}
                                                        </Text>
                                                        <View style={styles.calloutRow}>
                                                            <MaterialIcons
                                                                name="location-on"
                                                                size={13}
                                                                color="#2E7D32"
                                                            />
                                                            <Text
                                                                style={styles.calloutLocation}
                                                                numberOfLines={2}>
                                                                {loc.location_name}
                                                            </Text>
                                                        </View>
                                                        <View style={[styles.calloutRow, { marginTop: 4 }]}>
                                                            <MaterialIcons
                                                                name="access-time"
                                                                size={12}
                                                                color="#9E9E9E"
                                                            />
                                                            <Text style={styles.calloutTime}>{time}</Text>
                                                        </View>
                                                        {isSM && (
                                                            <Text style={styles.calloutAgent}>
                                                                Agent: {agent.name}
                                                            </Text>
                                                        )}
                                                    </View>
                                                </Callout>
                                            </Marker>
                                        );
                                    })}
                                </React.Fragment>
                            );
                        })}
                    </MapView>
                </View>
            )}

            {/* ── Bottom Stats Bar ── */}
            {!loading && agents.length > 0 && (
                <View style={styles.statsBar}>
                    <View style={styles.statPill}>
                        <Text style={styles.statValue}>{stats.stops}</Text>
                        <Text style={styles.statLabel}>Stops</Text>
                    </View>
                    <View style={styles.statPill}>
                        <Text style={styles.statValue}>{stats.km}</Text>
                        <Text style={styles.statLabel}>KM</Text>
                    </View>
                    <View style={styles.statPill}>
                        <Text style={styles.statValue}>{stats.firstPing}</Text>
                        <Text style={styles.statLabel}>First Ping</Text>
                    </View>
                    <View style={[styles.statPill, styles.statPillLast]}>
                        <Text style={styles.statValue}>{stats.lastPing}</Text>
                        <Text style={styles.statLabel}>Last Ping</Text>
                    </View>
                </View>
            )}
        </View>
    );
};

// ─────────────────────────────────────────────
// Redux
// ─────────────────────────────────────────────
const mapStateToProps = (state: any) => ({
    authData: state.auth,
});

export default connect(mapStateToProps)(LocationTrackerScreen);