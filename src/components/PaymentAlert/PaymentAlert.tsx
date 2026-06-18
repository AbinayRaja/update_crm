import {Alert} from 'react-native';

const PaymentAlertMessage = (props: any) => {
  const {title, message} = props;
  Alert.alert(title, message, [
    {text: 'Cancel', style: 'cancel'},
  ]);
};

export default PaymentAlertMessage;
