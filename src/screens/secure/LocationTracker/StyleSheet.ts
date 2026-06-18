/**
 * LocationTracker.StyleSheet.ts
 * YourFarm CRM — Location Tracker Styles
 */

import { StyleSheet, Dimensions } from 'react-native';
import { Color } from '../../../styles';

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
    // ── Container ───────────────────────────────
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },

    // ── Header ──────────────────────────────────
    header: {
        backgroundColor: Color.primary,
        paddingVertical: 12,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 4,
    },
    headerTitle: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: '600',
        marginLeft: 10,
        flex: 1,
    },
    headerSubtitle: {
        color: 'rgba(255,255,255,0.75)',
        fontSize: 11,
    },
    backBtn: {
        padding: 4,
    },

    // ── Date Picker Bar ──────────────────────────
    dateBar: {
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
        elevation: 1,
    },
    dateLabel: {
        fontSize: 13,
        color: '#555555',
        fontWeight: '500',
    },
    datePickerBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0F0F0',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        gap: 6,
    },
    datePickerText: {
        fontSize: 13,
        color: Color.primary,
        fontWeight: '600',
    },

    // ── Agent Selector (SM only) ─────────────────
    agentScrollWrap: {
        backgroundColor: '#1B5E20',
        paddingVertical: 8,
        paddingHorizontal: 10,
    },
    agentChip: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
        marginHorizontal: 4,
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    agentChipActive: {
        backgroundColor: '#FFFFFF',
    },
    agentChipText: {
        fontSize: 12,
        color: '#FFFFFF',
        fontWeight: '500',
    },
    agentChipTextActive: {
        color: '#1B5E20',
    },
    agentDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },

    // ── Map ─────────────────────────────────────
    mapContainer: {
        flex: 1,
    },
    map: {
        flex: 1,
        width: '100%',
        height: '100%',
    },

    // ── Marker Callout (hover popup) ─────────────
    calloutWrap: {
        width: 200,
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        padding: 10,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    calloutStop: {
        fontSize: 11,
        fontWeight: '700',
        color: Color.primary,
        marginBottom: 4,
        textTransform: 'uppercase',
    },
    calloutLocation: {
        fontSize: 13,
        fontWeight: '600',
        color: '#212121',
        marginBottom: 2,
    },
    calloutTime: {
        fontSize: 11,
        color: '#757575',
        marginBottom: 2,
    },
    calloutAgent: {
        fontSize: 11,
        color: '#757575',
        marginTop: 2,
    },
    calloutRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },

    // ── Bottom Stats Bar ─────────────────────────
    statsBar: {
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        paddingVertical: 10,
        paddingHorizontal: 8,
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
        elevation: 8,
    },
    statPill: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 4,
        borderRightWidth: 1,
        borderRightColor: '#E0E0E0',
    },
    statPillLast: {
        borderRightWidth: 0,
    },
    statValue: {
        fontSize: 16,
        fontWeight: '700',
        color: Color.primary,
    },
    statLabel: {
        fontSize: 10,
        color: '#9E9E9E',
        marginTop: 2,
        textAlign: 'center',
    },

    // ── Loading ──────────────────────────────────
    loadingWrap: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    loadingText: {
        fontSize: 14,
        color: '#757575',
        marginTop: 8,
    },

    // ── Empty State ──────────────────────────────
    emptyWrap: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
        gap: 10,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#424242',
        textAlign: 'center',
    },
    emptySubtitle: {
        fontSize: 13,
        color: '#9E9E9E',
        textAlign: 'center',
    },

    // ── Error ────────────────────────────────────
    errorBanner: {
        backgroundColor: '#FFEBEE',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#FFCDD2',
    },
    errorText: {
        fontSize: 12,
        color: '#C62828',
        textAlign: 'center',
    },
});

export default styles;

// Agent color palette — each FSO gets a distinct color for their polyline
export const AGENT_COLORS = [
    '#1565C0', // Blue
    '#E65100', // Deep Orange
    '#6A1B9A', // Purple
    '#00695C', // Teal
    '#AD1457', // Pink
    '#F9A825', // Amber
    '#2E7D32', // Green
    '#37474F', // Blue Grey
];