import React, { Component } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Alert,
    Keyboard,
    ActivityIndicator,
    StyleSheet,
    Image,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Navigation } from 'react-native-navigation';
import { connect } from 'react-redux';
import farm from '../../../assets/farm.jpeg';
import { resetPassword } from './Login.actions';
import styles from './ResetPasswordStyles';
import { IOS } from '../../../constants/constant';

interface State {
    mobile_no: string;
    isLoading: boolean;
    error: string;
    successMessage: string;
}

interface Props {
    componentId: string;
    dispatch: (action: any) => Promise<any>;
}

class ResetPassword extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
            mobile_no: '',
            isLoading: false,
            error: '',
            successMessage: '',
        };
    }

    handleResetPassword = async () => {

        const { mobile_no } = this.state;
        const { dispatch, componentId } = this.props;

        if (!mobile_no || mobile_no.length !== 10) {
            this.setState({ error: 'Please enter a valid 10-digit mobile number' });
            return;
        }

        Keyboard.dismiss();
        this.setState({ isLoading: true, error: '', successMessage: '' });

        try {
            await dispatch(resetPassword({ mobile_no }));
            this.setState({
                isLoading: false,
                mobile_no: '',
                successMessage: 'Sent successfully! Please call your Admin to get the new password.',
            });
        } catch (error: any) {
            this.setState({ isLoading: false });
            Alert.alert('Error', error?.message || 'Something went wrong');
        }
    };

    handleBack = () => {
        Navigation.pop(this.props.componentId);
    };

    render() {
        const { mobile_no, isLoading, error, successMessage } = this.state;

        return (
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === IOS ? 'padding' : undefined}>
                <ScrollView
                    contentContainerStyle={styles.scrollContainer}
                    keyboardShouldPersistTaps="handled">
                    {/* Hero Image */}
                    <Image style={styles.logoStyle} source={farm} resizeMode="cover" />

                    {/* Form Card */}
                    <View style={styles.card}>
                        <Text style={styles.title}>Reset Password</Text>
                        <Text style={styles.subtitle}>
                            Enter your registered mobile number to reset your password.
                        </Text>

                        {/* Mobile Input */}
                        <Text style={styles.fieldLabel}>Mobile Number</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter 10-digit number"
                            placeholderTextColor="#aaa"
                            keyboardType="number-pad"
                            maxLength={10}
                            value={mobile_no}
                            onChangeText={text =>
                                this.setState({
                                    mobile_no: text.replace(/\D/g, ''),
                                    error: '',
                                    successMessage: '',
                                })
                            }
                        />

                        {/* Character Count */}
                        <Text style={styles.charCount}>{mobile_no.length} / 10</Text>

                        {/* Validation Error */}
                        {error ? <Text style={styles.errorText}>⚠ {error}</Text> : null}

                        {/* Reset Button */}
                        <TouchableOpacity
                            style={[styles.button, isLoading && styles.buttonDisabled]}
                            onPress={this.handleResetPassword}
                            disabled={isLoading}
                            activeOpacity={0.85}>
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.buttonText}>Reset Password</Text>
                            )}
                        </TouchableOpacity>

                        {successMessage ? (
                            <Text style={styles.successText}>✓ {successMessage}</Text>
                        ) : null}

                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        );
    }
}

export default connect()(ResetPassword);

