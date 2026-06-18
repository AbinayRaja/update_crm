// StyleSheet.js
import {StyleSheet, Platform} from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 0,
    textAlign: 'center',
  },
  picker: {
    height: '100%',
    width: '100%',
    marginBottom: 20,
  },
  formContainer: {
    // marginTop: 100,
    marginBottom: 50,
    // padding:20
    flex: 1,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    position: 'relative',
  },
  input: {
    // borderWidth: 1,
    borderColor: 'green',
    marginBottom: 7,
    borderRadius: 8,
    color: 'green',
    backgroundColor: '#fff',
  },
  dropdown1BtnStyle: {
    width: '100%',
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'lightgreen',
    marginTop: 10,
    borderBottomWidth: 1,
  },
  dropdown: {
    // padding: 10,
    borderWidth: 1,
    borderColor: 'lightgreen',
    borderRadius: 8,
    backgroundColor: '#fff',
    height: 50,
    color: 'green',
  },
  dropdownViewD: {
    // marginBottom: 10,
    color: 'green',

    borderColor: 'green',
  },
  dropdown1BtnTxtStyle: {color: '#444', textAlign: 'left'},

  dropdown1DropdownStyle: {
    borderRadius: 5,
  },
  dropdown1RowStyle: {
    height: 50,
    marginLeft: 10,
  },
  dropdown1RowTxtStyle: {
    fontSize: 16,
    textAlign: 'left',
  },
  imagePickerContainer: {
    marginVertical: 10,
  },
  imagePickerLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#1e293b',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  space: {
    width: 10,
  },
  card: {
    alignItems: 'center',
    width: 100,
  },
  uploadButton: {
    backgroundColor: 'lightgray',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 20,
    marginBottom: 10,
    marginTop: 10,
  },
  containerImg: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: -25,
    // paddingHorizontal: 10,
    color: '#fff',
    flexWrap: 'wrap',
    marginRight: -270,
  },
  IMG: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
    // paddingHorizontal: 10,
    color: '#fff',
    flexWrap: 'wrap',
    // marginRight: -250,
  },
  buttonText: {
    color: 'white',
    fontSize: 12,
    textAlign: 'center',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 10,
    borderColor: '#ccc',
    borderWidth: 1,
  },
  activeButton: {
    backgroundColor: '#007BFF',
    padding: 5,
    borderRadius: 5,
    alignItems: 'center',
    color: '#fff',
    alignSelf: 'flex-end',
    width: 100,
    justifyContent: 'space-between',
    alignContent: 'space-between',
    marginLeft: -10,
    paddingHorizontal: 15,
  },

  disabledButton: {
    backgroundColor: '#d3d3d3', // Light gray
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
    color: '#fff',
    width: 100,
    paddingHorizontal: 15,
  },
});
