import { StyleSheet } from 'react-native';
import AppStyle from '../../../../src/styles/appStyleSheet';

const styles = StyleSheet.create({
  ...AppStyle,

  content: {
    ...AppStyle.content,
    marginTop: 30,
  },

  logoStyle: {
    width: 160,
    height: 160,
    alignSelf: 'center',
    marginTop: 54,
    // resizeMode: 'contain',
  },

  appName: {
    alignSelf: 'center',
    fontFamily: 'sans-serif-light',
    fontSize: 18,
    fontStyle: 'italic',
    ...AppStyle.lightText,
  },

  loginButton: {
    ...AppStyle.buttonBackGround,
    marginTop: 24,
  },
  changePasswordLink: {
    marginTop: 20,
    alignSelf: 'center',
  },
  changePasswordText: {
    color: 'blue',
    textDecorationLine: 'underline',
    fontSize: 14,
  },
  resetPasswordText: {
    color: 'red',
    textDecorationLine: 'underline',
    fontSize: 14,
  },
});

export default styles;
