import React from 'react';
import {View} from 'native-base';
import VideoPlayer from 'react-native-video-controls';
import styles from './StyleSheet';

const RenderVideo = (props: any) => {
  return (
    <View style={styles.playerView}>
      <VideoPlayer
        source={{uri: props.currentMessage.video}}
        toggleResizeModeOnFullscreen={false}
        disableFullscreen={true}
        disableBack={true}
        paused={true}
      />
    </View>
  );
};

export default RenderVideo;
