import {Text, View} from 'native-base';
import React from 'react';
import {ActivityIndicator} from 'react-native';
import {Color} from '../../styles';
import styles from './StyleSheet';

const PageLoader = () => {
  return (
    <View style={styles.loader}>
      <ActivityIndicator size="large" color={Color.primaryLoader} />
      <Text style={styles.loaderText}>Loading...</Text>
    </View>
  );
};

export default PageLoader;
