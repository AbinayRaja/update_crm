import {StyleSheet} from 'react-native';
import AppStyle, {Color} from '../../../../styles';

const styles = StyleSheet.create({
  ...AppStyle,

  listItemStyle: {
    marginTop: 2,
    marginBottom: 12,
  },

  listStyle: {
    marginBottom: 28,
    marginVertical: 2,
    marginHorizontal: 4,
  },

  itemSecondaryText: {
    marginLeft: 5,
    marginTop: 4,
  },
  noData: {
    alignItems: 'stretch',
    alignSelf: 'center',
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
  },

  noDataText: {
    color: Color.primaryText,
    flexDirection: 'column',
    justifyContent: 'center',
  },
});

export default styles;
