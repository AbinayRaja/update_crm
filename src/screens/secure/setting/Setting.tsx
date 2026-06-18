import {
  Container,
  Text,
  Content,
  List,
  ListItem,
  Left,
  Icon,
  Body,
  Right,
} from 'native-base';
import React, {useState, useEffect} from 'react';
import {ActivityIndicator, Alert, BackHandler, ToastAndroid} from 'react-native';
import {publicScreens} from '../../../navigation';
import {onLogout} from './Setting.actions';
import {connect} from 'react-redux';
import AlertMessage from '../../../components/AlertMessage/AlertMessage';
import {TrackScreen, TrackEvent} from '../../../lib/analytics';
import { Navigation } from 'react-native-navigation';


const SettingPage = (props: any) => {
  const [isLoading, setLoading] = useState(false);
  const [back,setBack] = useState(0)
  
  const backAction = () => {
    setTimeout(() => {
      setBack(0)
    }, 3000);
    if(back === 0){
      setBack((back)=>back + 1)
    }
    return true;
  };

  useEffect(() => {
    if(back === 1){
      ToastAndroid.show("press one more time to exit", ToastAndroid.SHORT);
    }
    if(back ===2){
      BackHandler.exitApp();
    }
  }, [back])
  
  

  useEffect(() => {
    TrackScreen('Settings page');

    const listener = {
      componentDidAppear: () => {
        BackHandler.addEventListener("hardwareBackPress", backAction);
      },
      componentDidDisappear: () => {
        BackHandler.removeEventListener("hardwareBackPress", backAction);
      }
    };

    const unsubscribe = Navigation.events().registerComponentListener(listener, props.componentId);

      return () => {
        // Make sure to unregister the listener during cleanup
        unsubscribe.remove();
      };
    
  },);


  const showAlert = () => {
    AlertMessage({
      title: 'Logout',
      message: 'Do you want to logout from YourFarm?',
      onPress: () => userLogout(),
    });
  };

  const userLogout = () => {
    TrackEvent('logout_clicked', {});
    setLoading(true);
    props
      .dispatch(onLogout())
      .then((msg: string) => {
        setLoading(false);
        ToastAndroid.show(msg, ToastAndroid.BOTTOM);
        publicScreens();
      })
      .catch((error: string) => {
        setLoading(false);
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
        publicScreens();
      });
  };

  return (
    <Container>
      <Content>
        <List>
          <ListItem itemDivider={true}>
            <Text>ACCOUNTS</Text>
          </ListItem>
          <ListItem icon={true} onPress={showAlert}>
            <Left>
              <Icon name="logout" type="MaterialCommunityIcons" />
            </Left>
            <Body>
              <Text>Logout</Text>
            </Body>
            {isLoading && (
              <Right>
                <ActivityIndicator size="small" color="#2e7d32" />
              </Right>
            )}
          </ListItem>
        </List>
      </Content>
    </Container>
  );
};

export default connect(null)(SettingPage);
