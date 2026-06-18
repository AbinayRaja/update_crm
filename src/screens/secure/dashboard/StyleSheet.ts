import { StyleSheet, Dimensions } from 'react-native';
import AppStyle, { Color } from '../../../../src/styles';

const { width, height } = Dimensions.get('window');

const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;

const scale = size => (width / guidelineBaseWidth) * size;
const verticalScale = size => (height / guidelineBaseHeight) * size;

const styles = StyleSheet.create({
  /* Container */
  container: {
    flex: 1,
    padding: scale(16),
    backgroundColor: '#fff',
  },

  /* Date Filter */
  dateFilterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: scale(10),
    backgroundColor: '#fff',
  },

  inputWrap: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },

  filterDateItem: {
    flex: 1,
    minHeight: verticalScale(42),
    marginHorizontal: scale(4),
  },

  filterDateIcon: {
    color: Color.iconColor,
    fontSize: scale(28),
  },
  dropdownDisabled: {
    backgroundColor: '#e0e0e0',
    opacity: 0.6,
  },
  /* Case Detail Cards */
  casedetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: scale(8),
    marginVertical: verticalScale(16),
  },

  caseFarmdetail: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginVertical: 19,
  },
  // orderCard: {
  //   flex: 1,
  //   minWidth: '30%',
  //   backgroundColor: '#7cc28f',
  //   borderRadius: scale(8),
  //   alignItems: 'flex-end',
  //   paddingVertical: verticalScale(8),
  //   paddingHorizontal: scale(10),
  // },

  orderCard: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    backgroundColor: '#7cc28f',
    borderRadius: 5,
    alignItems: 'flex-end',
    padding: 5,
    width: '40%',
    paddingHorizontal: 10,
  },
  orderCard1: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    backgroundColor: '#7cc28f',
    borderRadius: 5,
    alignItems: 'flex-end',
    padding: 5,
    width: '33%',
    paddingHorizontal: 10,
  },

  numberText: {
    fontSize: verticalScale(22),
    fontWeight: '600',
    color: 'blue',
  },

  desText: {
    fontSize: 16,
    color: 'black',
  },
  /* Dropdown */
  dropdown1BtnStyle: {
    width: '100%',
    minHeight: verticalScale(50),
    backgroundColor: '#FFF',
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: 'lightgreen',
  },

  dropdown1BtnTxtStyle: {
    color: '#444',
    textAlign: 'left',
    fontSize: verticalScale(14),
  },

  dropdown1DropdownStyle: {
    backgroundColor: '#EFEFEF',
  },

  dropdown1RowStyle: {
    backgroundColor: '#EFEFEF',
    borderBottomColor: '#C5C5C5',
  },

  dropdown1RowTxtStyle: {
    color: '#444',
    textAlign: 'left',
    fontSize: verticalScale(14),
  },

  /* Heading */
  heading: {
    fontSize: verticalScale(20),
    fontWeight: '500',
    color: 'green',
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(10),
  },

  /* Conversion Rate Card */
  rateCard: {
    // backgroundColor: '#fff',
    borderRadius: scale(18),
    padding: scale(20),
    borderWidth: 1,
    borderColor: '#000',
    marginBottom: verticalScale(20),
    backgroundColor: '#ECFDF5',
    height: 100
  },

  rateTitle: {
    color: '#000',
    fontSize: verticalScale(18),
    fontWeight: '600',
    marginBottom: -30,
  },

  rateValue: {
    fontSize: verticalScale(20),
    fontWeight: 'bold',
    color: '#000',
    alignSelf: 'flex-end',
    // marginTop: verticalScale(-10),
  },

  track: {
    height: 10,
    backgroundColor: '#E0E0E0',
    borderRadius: 10,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  progress: {
    height: 10,
    backgroundColor: '#0A74DA',
    borderRadius: 10,
    justifyContent: 'center',
  },
  thumb: {
    position: 'absolute',
    right: -6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#0A74DA',
  },
  text: {
    marginTop: 6,
    fontSize: 12,
    color: '#333',
  },
  progressWrapper: {
    marginBottom: verticalScale(20),
  },

  // progressBg: {
  //   height: verticalScale(14),
  //   backgroundColor: '#E6F4EA',
  //   borderRadius: scale(8),
  //   overflow: 'hidden',
  // },

  // progressFill: {
  //   height: '100%',
  //   backgroundColor: '#2E7D32',
  //   borderRadius: scale(8),
  // },

  /* TAG */
  progressTag: {
    position: 'absolute',
    top: verticalScale(-32),
    transform: [{ translateX: -18 }],
    backgroundColor: '#2E7D32',
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: scale(8),
    zIndex: 10,
  },

  tagPerText: {
    color: '#fff',
    fontSize: verticalScale(12),
    fontWeight: '700',
  },

  tagArrow: {
    position: 'absolute',
    bottom: -6,
    left: '50%',
    marginLeft: -6,
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#2E7D32',
  },

  /* Main Card */
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: scale(18),
    padding: scale(14),
    borderWidth: 1,
    borderColor: 'green',
    // marginBottom: verticalScale(12),
    paddingBottom: scale(5),

  },

  /* Grid */
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    // marginBottom: verticalScale(12),
  },

  miniCard: {
    flexBasis: '48%',
    paddingVertical: verticalScale(14),
    paddingHorizontal: scale(10),
    borderRadius: scale(14),
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    borderColor: 'green',
    borderWidth: 1,
    marginBottom: verticalScale(10),
  },

  activeMini: {
    backgroundColor: 'green',
  },

  miniLabel: {
    fontSize: 13,
    color: '#166534',
  },

  miniValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#14532D',
    marginTop: verticalScale(4),
  },

  activeText: {
    color: '#fff',
  },

  /* Details */

  // details: {
  //   marginTop: verticalScale(12),
  // },
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',


  },
  details1: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',

  },


  userBox: {
    width: '48%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 0.5,

    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(12),
    borderRadius: scale(8),
    marginBottom: verticalScale(12),
    borderColor: 'green',
    shadowColor: '#322d2d',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,

  },

  newUserBox: {
    backgroundColor: '#CADBFF',
  },

  existingUserBox: {
    backgroundColor: '#FFEDCA',
  },
  mobileBot: {
    backgroundColor: '#ceece5',
  },
  cluster: {
    backgroundColor: '#ceece5',
    width: '100%',

  },
  whatsappBot: {
    backgroundColor: '#f0d3ee',
  },

  userLabel: {
    fontSize: verticalScale(14),
    fontWeight: '600',
    color: '#112A46',
  },

  // countText: {
  //   fontSize: verticalScale(18),
  //   fontWeight: '700',
  //   color: '#112A46',
  // },
  assignedBox: {
    backgroundColor: '#FFCACB',
  },

  completedBox: {
    backgroundColor: '#E6FFCA',
  },

  prospectBox: {
    backgroundColor: '#E6FFCA',
    width: '100%',
  },
  NewCustomers1: {
    backgroundColor: '#E6FFCA',
    width: '100%',
  },
  NewCustomers2: {
    backgroundColor: '#FFCACB',
    width: '100%',
  },
  AllNewCustomers2: {
    backgroundColor: '#f7d4fa',
    width: '100%',
  },

  Customers1: {
    backgroundColor: '#CADBFF',

    width: '100%',
  },
  whatsapp: {
    backgroundColor: '#CADBFF',

    width: '100%',
  },
  Customers2: {
    backgroundColor: '#FFEDCA',
    width: '100%',
  },

  // Leads detail 4 cards
  leadsOpen: {
    backgroundColor: '#f7ca9e', // light blue
    width: '48%',
  },
  leadsClosed: {
    backgroundColor: '#faf2f6', // light pink
    width: '48%',
  },
  leadsAvgFrt: {
    backgroundColor: '#FEF9C3', // light yellow
    width: '48%',
  },
  leadsConvRate: {
    backgroundColor: '#D1FAE5', // light green
    width: '48%',
  },

  // Leads detail card — selected/active state
  leadsDetailActive: {
    backgroundColor: '#51975b',
    borderColor: '#51975b',
    shadowColor: '#51975b',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  leadsDetailCountBox: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderColor: 'rgba(255,255,255,0.3)',
  },
  // userLabel: {
  //   fontSize: verticalScale(15),
  //   fontWeight: '600',
  //   color: '#064E3B',
  // },

  countBox: {
    backgroundColor: '#fff',
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: scale(10),
    minWidth: scale(30),
    alignItems: 'flex-end',
    borderColor: 'green',
    borderWidth: 0.5,
  },

  countText: {
    color: '#000',
    fontSize: verticalScale(13),
    fontWeight: '700',
  },

  // details: {
  //   borderTopWidth: 1,
  //   borderTopColor: '#D1FAE5',
  //   paddingTop: verticalScale(12),
  // },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(10),
  },

  detailText: {
    fontSize: verticalScale(15),
    color: '#065F46',
    fontWeight: '500',
  },

  tag: {
    backgroundColor: '#BBF7D0',
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: scale(12),
  },

  tagText: {
    fontSize: verticalScale(12),
    fontWeight: '600',
    color: '#166534',
  },

  topCard: {
    padding: scale(16),
    alignItems: 'center',
    marginBottom: verticalScale(12),
    borderColor: 'green',
    borderWidth: 1,
    borderRadius: scale(14),
    backgroundColor: '#ECFDF5',
  },

  listStyle: {
    marginVertical: verticalScale(4),
    marginHorizontal: scale(4),
    marginBottom: verticalScale(28),
  },
  overDueCard: {
    backgroundColor: '#FFE5E5',
    borderColor: 'red',
    borderWidth: 1,
  },

  overDueText: {
    color: 'red',
  },
});

export default styles;
