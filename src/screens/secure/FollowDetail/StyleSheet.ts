import {StyleSheet} from 'react-native';

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#F7F8FA',
  },
  commentsContainer: {
    maxHeight: 100, // Adjust this as needed
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 5,
    marginVertical: 5,
  },
  card: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    // height: 600,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#333',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: 'black',
  },
    cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  cardLabel: {
    fontWeight: '600',
    color: '#000',
    fontSize: 16,
    flex: 1,
  },
  cardValue: {
    color: '#000',
    fontSize: 16,
    textAlign: 'right',
    flex: 2,
  },
  value: {
    fontSize: 16,
    fontWeight: '400',
    color: 'black',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FEECEC',
  },
  errorText: {
    color: 'red',
    fontSize: 18,
    fontWeight: 'bold',
  },
  addButton: {
    padding: 10,
    flexDirection: 'row',
    marginTop: 15,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    width: '80%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
  },
  backText: {
    fontSize: 16,
    color: 'blue',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  addButtonStyle: {
    backgroundColor: 'green',
    padding: 10,
    borderRadius: 5,
  },
  addText: {
    color: 'white',
  },
  closeButton: {
    backgroundColor: 'gray',
    padding: 10,
    borderRadius: 5,
  },
  closeText: {
    color: 'white',
  },
  input: {
    width: '80%',

    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    padding: 10,
    borderColor: 'lightgreen',
    position: 'relative',
    // bottom: 35,
    marginLeft:1
  },
  reminderContainer: {
    display: 'flex',
    // width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position:'relative',
    bottom:-10,
    // marginTop: 15,
    flexWrap: 'wrap',
    // gap: 5, // Optional: Adds spacing between buttons
  },
  timeButton: {
    backgroundColor: 'lightgrey',
    padding: 10,
    borderRadius: 10,
    textAlign: 'center',
    minWidth: 60,
  },

  selectedTimeButton: {
    backgroundColor: '#f2f2f2', // Lighter background when selected
  },

  customTimeButton: {
    backgroundColor: 'green',
    color: 'white',
    fontSize: 15,
    padding: 10,
    borderRadius: 10,
    textAlign: 'center',
    marginTop: 10,
    position: 'relative',
    right: 2,
  },
  dropdown1BtnStyle: {
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'lightgreen',
  },
  dropdown1BtnStyleerr: {
    width: '100%',
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'red',
  },
  dropdown2BtnStyle: {
    width: '100%',
    height: 50,
    backgroundColor: '#fff',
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
  dropdown1BtnTxtStyle: {color: '#444', textAlign: 'left', fontWeight: 'bold'},
  dropdown1DropdownStyle: {backgroundColor: '#red'},
  dropdown1RowStyle: {backgroundColor: '#EFEFEF', borderBottomColor: '#C5C5C5' ,padding:5,},
  dropdown1RowTxtStyle: {color: '#444', textAlign: 'left'},
  selectedTimeContainer: {
    marginBottom: 20,
    padding: 7,
    // backgroundColor: '#f2f2f2',
    borderRadius: 10,
    width: '60%',
    marginLeft: 100,
    position: 'relative',
    top: -30,
  },
  selectedTimeText: {
    fontSize: 15,
    textAlign: 'center',
    color: 'green',
    fontWeight: 'bold',
  },
});

export default styles;
