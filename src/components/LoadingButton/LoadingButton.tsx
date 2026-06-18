import {Button, Text} from 'native-base';
import React from 'react';
import {ActivityIndicator} from 'react-native';
import {LoadingButtonProps} from './LoadingButton.d';

const LoadingButton = (props: LoadingButtonProps) => (
  <Button
    color={props.color}
    disabled={props.isLoading || props.isFormDirty}
    block={props.block}
    onPress={props.onPress}
    style={props.style}>
    {props.isLoading && (
      <React.Fragment>
        <Text style={props.textColor} uppercase={false}>
          {props.loadingText}
        </Text>
        <ActivityIndicator size="small" color={props.loaderColor} />
      </React.Fragment>
    )}
    {!props.isLoading && (
      <Text style={props.textColor} uppercase={false}>
        {props.text}
      </Text>
    )}
  </Button>
);

export default LoadingButton;
