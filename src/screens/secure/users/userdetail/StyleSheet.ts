import {StyleSheet} from 'react-native';
import {STATE_NONE} from 'react-native-track-player';
import AppStyle, {Color} from '../../../../styles';

const styles = StyleSheet.create({
  ...AppStyle,

  fabButton: {
    backgroundColor: Color.primaryButton,
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    position: 'absolute',
    bottom: 10,
    right: 10,
    height: 70,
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

  itemStyle: {
    borderRadius: 4,
    marginLeft: 8,
    marginRight: 8,
  },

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
  inputText: {
    backgroundColor: 'white',
    borderRadius: 10,
    paddingStart: 5,
    marginBottom: 9,
  },

  searchViewStyle: {
    marginTop: 6,
    marginBottom: 4,
    flexDirection: 'row',
    marginHorizontal: 8,
  },

  refreshIconStyle: {
    color: Color.primaryLoader,
    fontSize: 40,
    marginTop: 4,
  },
  listStyle: {
    marginBottom: 36,
    marginVertical: 2,
    marginHorizontal: 4,
  },
  listItemStyle: {
    marginTop: 4,
    marginBottom: 2,
  },
  itemSecondaryText: {
    marginTop: 4,
  },
  timeStyle: {
    marginTop: 4,
    fontSize: 12,
    marginBottom: 4,
    alignSelf: 'flex-end',
    color: Color.badgeTime,
    marginRight: 10,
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
  },
  subscriptionText: {
    marginLeft: 5,
    marginTop: 4,
    color: 'red',
  },

  animals: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333333',
  },
  total: {
    fontSize: 16,
    fontWeight: '700',
  },
  orders: {
    backgroundColor: 'white',
    padding: 7,
    width: '40%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  selectedOrderText: {
    color: 'white',
    fontSize: 14,
  },
  ordersText: {
    color: 'black',
    fontSize: 14,
  },
  selectedOrder: {
    backgroundColor: 'green',
    padding: 7,
    width: '40%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  centeredView1: {
    top: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalView1: {
    backgroundColor: 'white',
    padding: 10,
    width: '100%',
    // borderRadius: 40,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonOrder: {
    marginTop: 30,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingStart: 10,
    width: '100%',
  },
  saveButton: {
    marginRight: 5,
    borderRadius: 20,
    padding: 10,
    paddingLeft: 15,
    paddingRight: 15,
    backgroundColor: '#2eb82e',
  },
  dropdown1BtnStyle: {
    width: '100%',
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 8,
    // borderWidth: 1,
    // borderColor:'green',
  },
  dropdown2BtnStyle: {
    width: '100%',
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'lightgreen',
  },
  dropdownMedicine1BtnStyle: {
    width: '100%',
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'lightgreen',
  },
  dropdownMedicine2BtnStyle: {
    width: '100%',
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'red',
  },
  dropdown1BtnTxtStyle: {color: '#444', textAlign: 'left'},
  dropdown1DropdownStyle: {backgroundColor: '#EFEFEF'},
  dropdown1RowStyle: {backgroundColor: '#EFEFEF', borderBottomColor: '#C5C5C5'},
  dropdown1RowTxtStyle: {color: '#444', textAlign: 'left'},
});

export default styles;
