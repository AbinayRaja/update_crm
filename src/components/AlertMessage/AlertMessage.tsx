import {Alert} from 'react-native';

const AlertMessage = (props: any) => {
  const {title, message} = props;
  Alert.alert(title, message, [
    {text: 'Yes', onPress: () => props.onPress()},
    {text: 'No', style: 'cancel'},
  ]);
};

export default AlertMessage;
