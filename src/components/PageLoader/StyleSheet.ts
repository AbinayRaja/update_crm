import {StyleSheet} from 'react-native';
import AppStyle, {Color} from '../../styles';

const styles = StyleSheet.create({
  ...AppStyle,

  loader: {
    alignItems: 'stretch',
    alignSelf: 'center',
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
  },

  loaderText: {
    color: Color.primaryText,
  },
});

export default styles;
