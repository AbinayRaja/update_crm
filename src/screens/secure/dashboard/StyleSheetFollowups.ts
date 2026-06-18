import { Dimensions, StyleSheet } from "react-native";


const { width, height } = Dimensions.get('window');

const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;
const scale = size => (width / guidelineBaseWidth) * size;
const verticalScale = size => (height / guidelineBaseHeight) * size;

const followupStyles = StyleSheet.create({

    container: {
        flex: 1,
        padding: scale(10),
        backgroundColor: '#fff',
    },

    headingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
    },

    headingBar: {
        width: 5,
        height: 24,
        backgroundColor: '#16a34a',
        borderRadius: 3,
        marginRight: 8,
    },

    headingText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#166534',
        letterSpacing: 0.3,
    },

    mainCard: {
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#86efac',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#16a34a',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 3,
    },

    totalRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'green',
        backgroundColor: 'green',
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 14,
        marginBottom: 10,
        shadowColor: '#ceece5',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 1,
        height: 70,
    },

    totalLabel: {
        flex: 1,
        fontSize: 13,
        color: '#fff',
    },

    totalCountBadge: {
        backgroundColor: 'green',
        // borderRadius: 20,
        // paddingHorizontal: 14,
        paddingVertical: 3,
        shadowColor: 'green',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 2,
    },

    totalCountText: {
        color: '#fff',
        fontSize: 22,
        fontWeight: '600',
    },

    statusRow: {
        flexDirection: 'row',
        marginBottom: 10,
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    overdueCard: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#fca5a5',
        borderRadius: 10,
        padding: 10,
        backgroundColor: '#fef2f2',
        marginRight: 6,
    },

    overdueValue: {
        fontSize: 22,
        fontWeight: '700',
        color: '#b91c1c',
    },

    overdueLabel: {
        fontSize: 13,
        color: '#b91c1c',
        marginTop: 2,
    },

    completedCard: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#86efac',
        borderRadius: 10,
        padding: 10,
        backgroundColor: '#f0fdf4',
        marginLeft: 6,
    },

    completedValue: {
        fontSize: 22,
        fontWeight: '700',
        color: '#15803d',
    },

    completedLabel: {
        fontSize: 13,
        color: '#15803d',
        marginTop: 2,
    },

    separator: {
        height: 1,
        backgroundColor: 'gray',
        marginVertical: 16,
        opacity: 0.6,
    },

    typeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#22c55e',
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 14,
        backgroundColor: '#f0fdf4',
        marginBottom: 8,
    },

    activeTypeRow: {
        borderWidth: 2,
        backgroundColor: 'green',
        color: '#fff'
    },

    typeLabel: {
        flex: 1,
        fontSize: 14,
        color: '#1f2937',
        fontWeight: '500',
    },
    activeTypeLabel: {
        flex: 1,
        fontSize: 14,
        color: '#fff',
        fontWeight: '500',
    },

    typeCountBadge: {
        backgroundColor: '#fff',
        borderRadius: 15,
        paddingHorizontal: 14,
        paddingVertical: 3,
        borderWidth: 1,
        borderColor: '#d1d5db',
    },

    activeTypeCountBadge: {
        borderColor: '#16a34a',
    },

    typeCountText: {
        color: '#000',
        fontSize: 13,
        fontWeight: '600',
    },

    subBoxRow: {
        flexDirection: 'row',
        marginHorizontal: 8,
        marginBottom: 12,
    },

    subOverdueCard: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#fca5a5',
        borderRadius: 10,
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: '#fef2f2',
        marginRight: 5,
    },

    subOverdueLabel: {
        flex: 1,
        fontSize: 13,
        color: '#b91c1c',
    },

    subOverdueBadge: {
        backgroundColor: '#fee2e2',
        borderWidth: 1,
        borderColor: '#fca5a5',
        borderRadius: 14,
        paddingHorizontal: 10,
        paddingVertical: 2,
    },

    subOverdueValue: {
        fontSize: 12,
        fontWeight: '600',
        color: '#b91c1c',
    },

    subCompletedCard: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#86efac',
        borderRadius: 10,
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: '#f0fdf4',
        marginLeft: 5,
    },

    subCompletedLabel: {
        flex: 1,
        fontSize: 13,
        color: '#15803d',
    },

    subCompletedBadge: {
        backgroundColor: '#dcfce7',
        borderWidth: 1,
        borderColor: '#86efac',
        borderRadius: 14,
        paddingHorizontal: 10,
        paddingVertical: 2,
    },

    subCompletedValue: {
        fontSize: 12,
        fontWeight: '600',
        color: '#15803d',
    },
});
export default followupStyles;
