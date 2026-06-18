import {Alert} from 'react-native';

const PaymentStatusAlertMessage = (props: any) => {
  const {title, message} = props;
  Alert.alert(title, message, [{text: 'Ok', style: 'cancel'}]);
};

export default PaymentStatusAlertMessage;
