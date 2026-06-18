import {StyleSheet} from 'react-native';
import {Color} from '../../../../styles';

const styles = StyleSheet.create({
  sendingContainer: {
    paddingRight: 10,
    paddingBottom: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textwhite: {
    width: '100%',
  },
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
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

  bottomComponentContainer: {
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    height: 50,
    backgroundColor: Color.primary,
    borderRadius: 50,
  },

  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  centeredView1: {
    top: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalView: {
    margin: 10,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 10,
    paddingLeft: 45,
    paddingRight: 45,
    width: '94%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalView1: {
    backgroundColor: 'white',
    padding: 10,
    width: '80%',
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
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
  },
  modalText1: {
    textAlign: 'center',
    backgroundColor: '#e6e6e6',
    width: '100%',
    fontSize: 16,
  },
  modalText2: {
    marginBottom: 25,
    textAlign: 'center',
    fontSize: 20,
  },
  recorder: {
    width: 75,
    height: 75,
    alignSelf: 'center',
    resizeMode: 'contain',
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
    paddingLeft: 3,
    paddingRight: 3,
  },
  imageStyle: {
    width: 150,
    height: 100,
    borderRadius: 13,
    margin: 2,
    resizeMode: 'contain',
  },
  sendIcon: {
    fontSize: 22,
    marginRight: 10,
    color: Color.primary,
  },
});

export default styles;
