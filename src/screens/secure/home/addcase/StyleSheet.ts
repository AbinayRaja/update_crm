import {StyleSheet} from 'react-native';
import {STATE_NONE} from 'react-native-track-player';
import AppStyle, {Color} from '../../../../styles';

const styles = StyleSheet.create({
  inputText: {
    backgroundColor: 'white',
    borderRadius: 10,
    paddingStart: 15,
    marginBottom: 9,

    // borderWidth: 1,
    // borderColor: 'lightgreen',
  },
  disabledDropdownBtnStyle: {
    width: '100%',
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderColor: 'gray',
    color: 'gray',
    opacity: 0.5,
  },

  dropdownView: {
    flexDirection: 'column',
    paddingTop: '2%',
    marginTop: 5,
  },

  dropdown1BtnStyle: {
    width: '100%',
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'lightgreen',
  },
  dropdownMedicine1BtnStyle: {
    width: '60%',
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'lightgreen',
  },
  disabledMedicineDropdownBtnStyle: {
    width: '60%',
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    justifyContent: 'center',
    borderColor: 'gray',
    color: 'gray',
    opacity: 0.5,
  },

  dropdown2BtnStyle: {
    width: '100%',
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'red',
  },
  dropdownMedicine2BtnStyle: {
    width: '60%',
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'red',
  },
  dropdown1BtnTxtStyle: {
    color: '#444',
    textAlign: 'center',
    alignSelf: 'center',
  },

  dropdown1DropdownStyle: {backgroundColor: '#EFEFEF', padding: 5},
  dropdown1RowStyle: {
    backgroundColor: '#EFEFEF',
    borderBottomColor: '#C5C5C5',
    height: 60,
    //  padding:5
  },
  dropdown1RowTxtStyle: {
    textAlign: 'center',
    fontSize: 16,
    color: '#000',
    paddingHorizontal: 10,
    alignSelf: 'center',
  },
  prescripGrp: {
    marginTop: '4%',
    paddingTop: '5%',
    borderWidth: 1,
    borderColor: 'lightgreen',
    borderRadius: 5,

    // height:170
  },

  prescrib_qty: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    height: 62,
    marginTop: 5,
    marginBottom: 10,
    marginLeft: '3%',
    width: 400,
  },
  disabledDropdownButton: {
    // backgroundColor: '#e0e0e0',
    borderColor: '#c0c0c0',
    width: '90%',
  },
  prescrib: {
    height: 61,
    width: '61%',
    marginRight: '2%',
  },
  qty: {
    width: '25%',
    marginLeft: '3%',
    marginBottom: '3%',
    marginTop: -5,
    height: 60,
  },
  handleQtyChanges: {
    width: '35%',
    marginLeft: '3%',
    marginBottom: '3%',
    marginTop: -5,
    height: 30,
    textAlign: 'center',
  },
  addCasefields: {
    marginTop: 8,

    // marginBottom:5
  },
  addNumberFields: {
    width: '30%',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // marginBottom:10
  },
  cancelMorePres: {
    zIndex: 1,
    right: 38,
    bottom: 17,
    marginRight: '1%',
  },
  addMorePres: {
    zIndex: 1,
    right: 5,
    bottom: 17,
    marginRight: '20%',
  },
  contentContainer: {
    flexDirection: 'column',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    height: '18%',
    width: '90%',
    borderColor: 'lightgreen',
    borderRadius: 5,
    borderWidth: 1.5,
    paddingLeft: 15,
  },
  buttonContainer: {
    paddingTop: 25,
    paddingBottom: 10,
    alignItems: 'center',
    width: '100%',
  },
  buttonView: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '90%',
  },
  modelButton: {
    backgroundColor: 'lightgreen',
    justifyContent: 'center',
    alignItems: 'center',
    width: '50%',
    borderRadius: 5,
  },
  buttontxt: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    // paddingHorizontal: 10,
    color: '#fff',
  },
  card: {
    alignItems: 'center',
    width: 90,
  },
  uploadButton: {
    // backgroundColor: 'lightgrey',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 20,
    marginBottom: 10,
    marginTop: 10,
    // color:'blue'
  },
  buttonText: {
    color: 'white',
    fontSize: 13,
    textAlign: 'center',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 10,
    borderColor: 'green',
    borderWidth: 1,
  },
  activeButton: {
    // backgroundColor: '#007BFF', // Blue
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
    color: '#fff',
    width: 100,
    justifyContent: 'space-between',
    alignContent: 'space-between',
    marginLeft: -10,
    paddingHorizontal: 2,
  },
  photos: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1565c0',
    marginBottom: -16,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  imageWrapper: {
    position: 'relative',
    top: 20,
    // left: 2,
    marginBottom: 10,

    justifyContent: 'space-evenly',
    // alignContent: 'space-between',
    marginLeft: -3,
    paddingHorizontal: 1,
    // marginRight: -5,
  },
  disabledButton: {
    // backgroundColor: '#d3d3d3', // Light gray
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
    color: '#fff',
    width: 100,
  },
});

export default styles;
