import React from 'react';
import {Image, Linking, Text, TouchableOpacity} from 'react-native';
import ClipImage from '../../assets/clip.png';
import styles from './StyleSheet';

const renderCustomView = (props: any) => {
  const {currentMessage} = props;

  const openVideo = () => {
    Linking.openURL(currentMessage.doc);
  };

  if (currentMessage.doc) {
    return (
      <TouchableOpacity onPress={openVideo} style={styles.imageView}>
        <Image style={styles.imageStyle} source={ClipImage} />
        <Text style={styles.textStyle}>{currentMessage.fileName}</Text>
      </TouchableOpacity>
    );
  } else {
    return null;
  }
};

export default renderCustomView;
