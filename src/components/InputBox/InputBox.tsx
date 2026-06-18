import { FormControl, Input } from 'native-base';
import React from 'react';
import styles from './StyleSheet';

const InputBox = (props: any) => {
  return (
    <FormControl style={styles.itemView}>
      {props.lableName && (
        <FormControl.Label style={styles.lableName}>{props.lableName}</FormControl.Label>
      )}
      <Input
        variant="underlined"
        {...props}
        {...props.input}
        style={styles.textColor}
      />
    </FormControl>
  );
};

export default InputBox;
