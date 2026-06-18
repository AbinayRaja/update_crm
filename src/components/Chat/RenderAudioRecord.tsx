import React, {useRef} from 'react';
import {TouchableOpacity, Platform, PermissionsAndroid} from 'react-native';
import AudioRecord from 'react-native-audio-record';
import RNFS from 'react-native-fs';
import styles from './StyleSheet';
import Icon from 'react-native-vector-icons/MaterialIcons';

const RenderAudioRecord = ({onStart, onStop}: any) => {
  const audioPath = useRef('');

  const startRecord = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) return;
    }

    audioPath.current = `${RNFS.CachesDirectoryPath}/${Date.now()}.mp3`;

    AudioRecord.init({
      sampleRate: 16000,
      channels: 1,
      bitsPerSample: 16,
      audioSource: 6,
      wavFile: audioPath.current,
    });

    AudioRecord.start();
    onStart && onStart();
  };

  const stopRecord = async () => {
    const result = await AudioRecord.stop();
    return {
      uri: Platform.OS === 'android' ? `file://${result}` : result,
      name: `${Date.now()}.mp3`,
      type: 'audio/mp3',
    };
  };

  return (
    <TouchableOpacity style={styles.recorderStyle} onPress={startRecord}>
      <Icon name="mic" size={24} color="#000" />
    </TouchableOpacity>
  );
};

export default RenderAudioRecord;