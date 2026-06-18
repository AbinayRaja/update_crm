import {StyleSheet} from 'react-native';
import { STATE_NONE } from 'react-native-track-player';
import AppStyle, {Color} from '../../../../src/styles';

const styles = StyleSheet.create({
    dateFilterContainer: {
        flexDirection: 'row',
        width:'100%',
        // alignItems: 'flex-start',
        justifyContent:"space-between",
        alignContent:'center',
        height: 50,
        // paddingLeft: 13,
        padding:10,
        // marginTop:5,
        // marginBottom:9,
        backgroundColor:'white'
      },
      inputWrap: {
        // flex: 1,
        justifyContent: 'space-between',
        flexDirection: 'column',
      },
      filterDateItem: {
        height: 42,
        width: 160,
      },
      filterDateIcon: {
        color: Color.iconColor,
        fontSize: 34,
      },
      numberText:{
        fontSize:20,
        color:'blue'
        // fontWeight:'bold'
      },
      desText:{
        fontSize:16,
        color:'black'
      },
      casedetail:{
        display:'flex',
        flexDirection:"row",
        justifyContent:'space-evenly',
        marginVertical:19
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
      orderCard:{
        display:"flex",
        flexDirection:"column",
        justifyContent:'center',
        backgroundColor:'#7cc28f',
        borderRadius:5,
        alignItems:"flex-end",
        padding:5,
        width:'40%',
        paddingHorizontal:10
      },
      orderCard1:{
        display:"flex",
        flexDirection:"column",
        justifyContent:'center',
        backgroundColor:'#7cc28f',
        borderRadius:5,
        alignItems:"flex-end",
        padding:5,
        width:'33%',
        paddingHorizontal:10
      }
});

export default styles;
