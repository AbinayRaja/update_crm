import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
        backgroundColor: '#fff',
        paddingBottom: 32,
    },

    logoStyle: {
        width: 160,
        height: 160,
        alignSelf: 'center',
        marginTop: 54,
    },

    card: {
        margin: 16,
        padding: 24,
        borderColor: '#000',
        // borderWidth: 1,
    },

    tag: {
        alignSelf: 'flex-start',
        backgroundColor: '#eaf3de',
        color: '#3B6D11',
        fontSize: 11,
        fontWeight: '600',
        letterSpacing: 1,
        paddingLeft: 10,
        paddingRight: 10,
        paddingTop: 4,
        paddingBottom: 4,
        borderRadius: 20,
        marginBottom: 14,
        overflow: 'hidden',
    },

    title: {
        fontSize: 26,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#1a1a1a',
    },

    subtitle: {
        fontSize: 14,
        color: 'blue',
        lineHeight: 20,
        marginBottom: 24,
    },

    fieldLabel: {
        fontSize: 12,
        fontWeight: '500',
        color: '#888',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        marginBottom: 6,
    },

    input: {
        borderWidth: 0.5,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingLeft: 14,
        paddingRight: 14,
        paddingTop: 12,
        paddingBottom: 12,
        fontSize: 15,
        color: '#1a1a1a',
        backgroundColor: '#fafafa',
    },

    charCount: {
        fontSize: 11,
        color: '#aaa',
        textAlign: 'right',
        marginTop: 4,
        marginBottom: 12,
    },

    errorText: {
        color: '#c0392b',
        fontSize: 12,
        marginBottom: 12,
    },

    successText: {
        color: '#3B6D11',
        fontSize: 13,
        fontWeight: '600',
        marginTop: 14,
        textAlign: 'center',
        lineHeight: 20,
    },

    button: {
        backgroundColor: '#3B6D11',
        paddingTop: 14,
        paddingBottom: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 4,
    },

    buttonDisabled: {
        backgroundColor: '#7aaa55',
    },

    buttonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '600',
    },

    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 18,
        marginBottom: 18,
    },

    dividerLine: {
        flex: 1,
        height: 0.5,
        backgroundColor: '#ddd',
    },

    dividerText: {
        fontSize: 12,
        color: '#aaa',
        marginLeft: 10,
        marginRight: 10,
    },

    backButton: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 12,
        borderWidth: 0.5,
        borderColor: '#ccc',
        borderRadius: 8,
    },

    backText: {
        color: '#555',
        fontSize: 14,
    },
});

export default styles;