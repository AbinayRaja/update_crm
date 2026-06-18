import {Dimensions, StyleSheet} from 'react-native';

const {height: baseHeight, width: baseWidth} = Dimensions.get('window');

const horizontalScale = (size: number) => (baseWidth / 375) * size;
const verticalScale = (size: number) => (baseHeight / 812) * size;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: '#f5f7fa',
    padding: horizontalScale(15), // Reduced padding for more animation space
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(15),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  icon: {
    fontSize: verticalScale(24),
    color: '#fff',
    marginRight: horizontalScale(6),
  },
  title: {
    fontSize: verticalScale(16),
    fontWeight: '600',
    color: '#fff',
  },
  heading: {
    fontSize: verticalScale(20),
    fontWeight: '700',
    color: '#1F2D3D',
    padding: horizontalScale(10),
  },
  subheading: {
    fontSize: verticalScale(18),
    fontWeight: '400',
    color: 'green',
    padding: horizontalScale(10),
    marginLeft: 5,
    marginTop: 5,
  },
  subHeading: {
    fontSize: verticalScale(13),
    color: '#6B7280',
    marginTop: verticalScale(4),
  },
  value: {
    fontSize: verticalScale(22),
    color: 'blue',
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  conversation: {
    color: '#fff',
    fontSize: verticalScale(22),
    textAlign: 'center',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowLabel: {
    fontSize: verticalScale(16),
    fontWeight: '500',
  },
  rowValue: {
    fontSize: verticalScale(16),
  },
  dateFilterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(10),
    backgroundColor: '#f9f9f9',
  },
  inputWrap: {
    flex: 1,
    marginHorizontal: horizontalScale(5),
  },
  filterDateItem: {
    borderColor: '#ccc',
    borderRadius: horizontalScale(5),
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  filterDateIcon: {
    fontSize: verticalScale(24),
    color: '#555',
    padding: verticalScale(10),
  },
  card: {
    backgroundColor: '#93d3a4ff',
    borderRadius: horizontalScale(8),
    padding: horizontalScale(15),
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    margin: horizontalScale(5), 
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  pending: {
    backgroundColor: 'orange',
    borderRadius: horizontalScale(8),
    padding: horizontalScale(15),
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    margin: horizontalScale(5), // Ensure space for animation
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  casedetail: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginVertical: verticalScale(15),
  },
  numberText: {
    fontSize: verticalScale(22),
    color: 'blue',
    fontWeight: '600',
    alignSelf: 'center',
  },
  desText: {
    fontSize: verticalScale(18),
    color: 'black',
    fontWeight: '500',
    marginBottom: verticalScale(5),
    alignSelf: 'center',
  },
  dessText: {
    color: 'white',
    fontSize: verticalScale(16),
    fontWeight: '500',
    marginBottom: verticalScale(5),
    alignSelf: 'center',
  },
  numText: {
    color: 'white',
    fontSize: verticalScale(20),
    fontWeight: '600',
    alignSelf: 'center',
  },
  rowContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    padding: horizontalScale(15),
  },
  orderCard: {
    padding: horizontalScale(15),
    marginVertical: verticalScale(5),
    width: '140%',
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: horizontalScale(10),
    borderWidth: 2,
    borderColor: '#abd8b7ff',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 1},
    shadowRadius: 3,
    elevation: 2,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  arrow: {
    fontSize: verticalScale(22),
    color: 'green',
    marginLeft: horizontalScale(5),
  },
  listContainer: {
    marginTop: verticalScale(10),
  },
});

export default styles;
