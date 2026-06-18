import {StyleSheet} from 'react-native';
import {Color} from '../../../styles';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },

  loadingText: {
    color: Color.primaryLoader,
    fontSize: 16,
  },
});

export default styles;
