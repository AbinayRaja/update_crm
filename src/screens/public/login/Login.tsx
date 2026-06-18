import { Container, Text } from 'native-base';
import React, { useState, useEffect } from 'react';
import {
  Keyboard,
  Image,
  ToastAndroid,
  Platform,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Field, InjectedFormProps, reduxForm, reset } from 'redux-form';
import LoadingButton from '../../../components/LoadingButton';
import RenderInputBox from '../../../components/RenderInputBox';
import { Color } from '../../../styles';
import styles from './StyleSheet';
import validate from './validate';
import farm from '../../../assets/farm.jpeg';
import { userLogin } from './Login.actions';
import { secureScreens } from '../../../navigation';
import { TrackScreen, TrackEvent } from '../../../lib/analytics';
import { Navigation } from 'react-native-navigation';

const Login: React.FC<InjectedFormProps<{}>> = (props: any) => {
  const { handleSubmit } = props;
  const [isLoading, setLoading] = useState(false);

  useEffect(() => {
    TrackScreen('Login page');
  });

  const login = (values: any) => {
    Keyboard.dismiss();
    setLoading(true);
    TrackEvent('login_button_clicked', {});
    props
      .dispatch(userLogin(values))
      .then((msg: string) => {
        setLoading(false);
        props.dispatch(reset('loginForm'));
        if (msg !== 'Invalid Data') {
          secureScreens();
        } else {
          ToastAndroid.show(
            'Please enter the correct Mobile number or Password ',
            ToastAndroid.BOTTOM,
          );
        }
      })
      .catch((error: string) => {
        props.dispatch(reset('loginForm'));
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
        setLoading(false);
      });
  };
  const handleClick = () => {
    Navigation.push(props.componentId, {
      component: {
        name: 'ChangePassword',
        options: {
          topBar: {
            title: { text: 'Change Password' },
          },
        },
      },
    });
  };

  const handleResetClick = () => {
    Navigation.push(props.componentId, {
      component: {
        name: 'ResetPassword',
        options: {
          topBar: {
            title: { text: 'Reset Password' },
          },
        },
      },
    });
  };




  return (
    <Container>
      <Image style={styles.logoStyle} source={farm} />
      <ScrollView contentContainerStyle={styles.content}>
        <Field
          name={'mobile_no'}
          lableName="Mobile No"
          component={RenderInputBox}
          maxLength={10}
          keyboardType={'number-pad'}
        />
        <Field
          name={'password'}
          lableName="Password"
          component={RenderInputBox}
          secureTextEntry={true}
          keyboardType="numbers-and-punctuation"
        />

        <LoadingButton
          isLoading={isLoading}
          loadingText="Logging In"
          text="Login"
          block={true}
          color={Color.primaryButton}
          loaderColor={Color.secondaryLoader}
          textColor={styles.secondaryText}
          style={styles.loginButton}
          onPress={handleSubmit(login)}
        />

        <TouchableOpacity
          onPress={handleResetClick}
          style={styles.changePasswordLink}>
          <Text style={styles.resetPasswordText}>Forget Password ?</Text>
        </TouchableOpacity>

      </ScrollView>
    </Container>
  );
};

export default reduxForm<{}>({
  form: 'loginForm',
  validate,
})(Login);
