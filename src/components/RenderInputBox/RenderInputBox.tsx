import {Text, View} from 'native-base';
import React from 'react';
import InputBox from '../InputBox';
import styles from './StyleSheet';

const RenderInputBox = (props: any) => {
  const {
    input: {onChange, ...restInput},
    meta: {touched, error, active},
  } = props;

  return (
    <View style={styles.alignment}>
      <InputBox
        {...props}
        {...restInput}
        isFocused={active}
        isTouched={touched}
        error={error}
        onChange={onChange}
      />
      {touched && error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

export default RenderInputBox;
