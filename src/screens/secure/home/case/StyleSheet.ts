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
  searchViewStyle: {
    marginTop: 6,
    marginBottom: 4,
  },
  itemStyle: {
    borderRadius: 4,
    marginLeft: 8,
    marginRight: 8,
  },
  fabButton: {
    backgroundColor: Color.primaryButton,
    alignItems: 'center',
    justifyContent: 'center',
    width: 65,
    position: 'absolute',
    bottom: 10,
    right: 10,
    height: 65,
    borderRadius: 100,
  },
  overLayLoader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    position: 'absolute',
    height: '100%',
    width: '100%',
  },
  
});

export default styles;
