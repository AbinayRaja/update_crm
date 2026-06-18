import {StyleSheet} from 'react-native';
import { STATE_NONE } from 'react-native-track-player';
import AppStyle, {Color} from '../../../../styles';

const styles = StyleSheet.create({
    inputText:{
      backgroundColor:'white',
      borderRadius:10,
      paddingStart:5,
      marginBottom:9
    },
    dropdown1BtnStyle: {
      width: '100%',
      height: 50,
      backgroundColor: '#FFF',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: 'lightgreen',
    },
    dropdown1BtnTxtStyle: {color: '#444', textAlign: 'left'},
    dropdown1DropdownStyle: {backgroundColor: '#EFEFEF'},
    dropdown1RowStyle: {backgroundColor: '#EFEFEF', borderBottomColor: '#C5C5C5'},
    dropdown1RowTxtStyle: {color: '#444', textAlign: 'left'},
});

export default styles;
