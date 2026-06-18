import React, {useEffect} from 'react';
import {ActivityIndicator, Text, View} from 'react-native';
import styles from './StyleSheets';
import {store} from '../../../redux/store';
import {secureScreens, publicScreens} from '../../../navigation';
import {size} from 'lodash';

export const Boot = () => {
  useEffect(() => {
    const userData = store.getState().authToken.data;
    if (size(userData) > 0 && userData?.authorization !== '') {
      secureScreens();
    } else {
      publicScreens();
    }
  }, []);
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#2e7d32" />
      <Text style={styles.loadingText}>Loading</Text>
    </View>
  );
};

export default Boot;
