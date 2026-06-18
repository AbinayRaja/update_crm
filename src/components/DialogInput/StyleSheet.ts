import {StyleSheet} from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.62)',
  },
  modal_container: {
    marginLeft: 30,
    marginRight: 30,
    backgroundColor: '#fff',
    elevation: 24,
    minWidth: 280,
    borderRadius: 5,
  },
  modal_body: {
    padding: 24,
  },
  title_modal: {
    fontWeight: 'bold',
    fontSize: 20,
    textAlign: 'left',
  },
  message_modal: {
    fontSize: 16,
    textAlign: 'left',
    marginTop: 20,
  },
  input_container: {
    textAlign: 'left',
    fontSize: 16,
    color: 'rgba(0,0,0,0.54)',
    marginTop: 8,
    borderBottomWidth: 2,
    borderColor: '#009688',
  },
  btn_container: {
    flex: 1,
    flexDirection: 'row',
    alignSelf: 'flex-end',
    maxHeight: 52,
    paddingTop: 8,
    paddingBottom: 8,
  },
  divider_btn: {
    width: 0,
  },
  touch_modal: {
    paddingRight: 8,
    minWidth: 64,
    height: 36,
  },
  btn_modal_left: {
    textAlign: 'right',
    color: '#009688',
    padding: 8,
  },
  btn_modal_right: {
    textAlign: 'right',
    color: '#009688',
    padding: 8,
  },
});

export default styles;
