import { StyleSheet } from 'react-native';
import { STATE_NONE } from 'react-native-track-player';
import AppStyle, { Color } from '../../../../styles';

const styles = StyleSheet.create({
  ...AppStyle,

  fabButton: {
    backgroundColor: Color.primaryButton,
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    position: 'absolute',
    bottom: 10,
    right: 10,
    height: 50,
    borderRadius: 100,
  },
  fabButton1: {
    backgroundColor: Color.primaryButton,
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    position: 'absolute',
    bottom: 75,
    right: 10,
    height: 50,
    borderRadius: 100,
  },
  remainderbadge: {
    position: 'relative',
    height: 20,
    width: 20,
    backgroundColor: 'red',
    paddingLeft: -1,
    paddingRight: -1,
    marginLeft: -13,
    marginTop: -6,
  },
  remaindertext: {
    color: 'white',
    position: 'absolute',
    marginTop: -3,
    marginLeft: 4,
    fontSize: 10,
  },

  remaindertextdouble: {
    color: 'white',
    position: 'absolute',
    marginTop: -3,
    marginLeft: 2,
    fontSize: 9,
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

  itemView: {
    marginBottom: 2,
    marginLeft: 8,
    marginTop: 8,
  },

  // itemStyle: {
  //   borderRadius: 4,
  //   marginLeft: 7,
  //   marginRight: 7,
  // },

  iconTextView: {
    color: Color.lightText,
    fontSize: 24,
  },

  avatarStyle: {
    marginTop: 8,
    backgroundColor: Color.primaryButton,
    borderRadius: 25,
    height: 50,
    justifyContent: 'center',
    width: 50,
  },

  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
    marginLeft: 22,
    marginRight: 22,
    marginTop: 6,
  },

  syncTextStyle: {
    alignSelf: 'center',
    color: Color.primaryText,
    fontSize: 16,
    marginTop: 8,
  },

  // searchViewStyle: {
  //   marginTop: 6,
  //   marginBottom: 4,
  //   flexDirection: 'row',
  //   marginHorizontal: 8,
  //   width: 360,
  // },
  searchViewStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  itemStyle: {
    borderRadius: 8,
  },


  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,       // comfortable tap area
    minWidth: 48,               // guaranteed space on small phones
  },
  iconLabel: {
    fontSize: 10,
    color: 'green',
    marginTop: 2,
  },

  refreshIconStyle: {
    color: Color.primaryLoader,
    fontSize: 40,
    marginTop: 4,
  },
  listStyle: {
    marginBottom: 20,
    marginVertical: 2,
    marginHorizontal: 4,
  },
  listItemStyle: {
    // marginTop: 4,
    // marginBottom: 2,
  },
  itemSecondaryText: {
    marginLeft: 5,
    marginTop: 4,
  },
  timeStyle: {
    marginTop: 4,
    fontSize: 12,
    marginBottom: 4,
    alignSelf: 'flex-end',
    color: Color.badgeTime,
  },
  badgeStyle: {
    backgroundColor: Color.badgeColor,
  },
  paidStyle: {
    backgroundColor: Color.primaryButton,
    marginTop: 6,
  },
  assignButton: {
    height: 30,
    width: 90,
    backgroundColor: Color.primaryButton,
    borderRadius: 10,
    marginTop: 4,
    marginLeft: 4,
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
  assignContainer: {
    paddingVertical: 4,
    paddingHorizontal: 4,
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 5,
  },
  asssignText: {
    paddingLeft: 5,
    fontSize: 15,
    color: 'grey',
  },
  dateIcon: {
    marginTop: 10,
    marginRight: 2,
  },
  filterDateView: {
    flexDirection: 'row',
    marginBottom: 2,
    alignSelf: 'center',
  },
  filterDateIcon: {
    color: Color.iconColor,
    fontSize: 34,
  },
  filterDateItem: {
    height: 42,
    width: 160,
  },
  inputWrap: {
    flex: 1,
    justifyContent: 'space-between',
    flexDirection: 'column',
  },
  dateFilterContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    height: 50,
    paddingLeft: 13,
    marginTop: 4,
  },
  subscriptionText: {
    marginLeft: 5,
    marginTop: 4,
    color: 'red',
  },
  tagBox: {
    backgroundColor: '#e0f2ff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'center',
    padding: 10,
    // position: 'relative',
    // bottom: 40,
    // left: 140,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0077b6',
  },
});

export default styles;
