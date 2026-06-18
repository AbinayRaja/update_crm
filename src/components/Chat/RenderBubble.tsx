import React, { useState, useEffect } from 'react';
import { Text, View } from 'native-base';
import { Bubble, InputToolbar } from 'react-native-gifted-chat';
import { ActivityIndicator, ToastAndroid, TouchableOpacity } from 'react-native';
import styles from './StyleSheet';
import { Color } from '../../styles';
import EntypoIcon from 'react-native-vector-icons/Entypo';
import farm from '../../assets/farm.jpeg';
// import RNTrackPlayer from 'react-native-track-player';
import MusicIcons from 'react-native-vector-icons/Fontisto';
import Slider from '@react-native-community/slider';
import SystemSetting from 'react-native-system-setting';
import TrackPlayer, {
  State,
  Capability,
  useProgress,
  Event,
} from 'react-native-track-player';

function buildTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  totalSeconds %= 3600;

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);

  const minutesStr = String(minutes).padStart(2, '0');
  const secondsStr = String(seconds).padStart(2, '0');

  if (hours > 60) {
    return `${hours}:${minutesStr}:${secondsStr}`;
  }

  return `${minutesStr}:${secondsStr}`;
}

const RenderAudio = ({ currentMessage, currentAudioId, setCurrentAudioId, user }) => {
  const [isAudioPlaying, setAudioPlaying] = useState(false);
  const [isAudioLoading, setAudioLoading] = useState(false);
  const [volume, setVolume] = useState(0);
  const { position, duration } = useProgress();
  const isThisPlaying = currentAudioId === currentMessage._id;

  useEffect(() => {
    setup();
    const sub = TrackPlayer.addEventListener(Event.PlaybackState, trackListen);
    return () => sub.remove();
  }, []);

  const trackListen = (data: any) => {
    switch (data.state) {
      case State.Playing:
        setAudioPlaying(true);
        setAudioLoading(false);
        break;
      case State.Paused:
        setAudioPlaying(false);
        break;
      case State.Stopped:
        setAudioPlaying(false);
        setCurrentAudioId(null);
        break;
      case State.Buffering:
        setAudioLoading(true);
        break;
    }
  };

  async function setup() {
    try {
      await TrackPlayer.setupPlayer({});
      await TrackPlayer.updateOptions({
        stopWithApp: true,
        capabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.SkipToNext,
          Capability.SkipToPrevious,
          Capability.Stop,
        ],
        compactCapabilities: [Capability.Play, Capability.Pause],
      });
    } catch (error) {
      // console.log('TrackPlayer setup error:', error);
    }
  }

  const playOrPause = async () => {
    try {
      const state = await TrackPlayer.getState();

      if (currentAudioId !== currentMessage._id) {
        // New audio
        setCurrentAudioId(currentMessage._id);
        await TrackPlayer.reset();
        await TrackPlayer.add({
          id: currentMessage._id,
          url: currentMessage.audio,
          title: 'Voice Message',
        });
        await TrackPlayer.play();
        return;
      }

      // Toggle play/pause
      if (state === State.Playing) {
        await TrackPlayer.pause();
      } else {
        await TrackPlayer.play();
      }
    } catch (e) {
      // console.log('Audio error:', e);
    }
  };

  const seekTo = async (value: number) => {
    await TrackPlayer.seekTo(value);
  };

  const stopAudio = async () => {
    try {
      await TrackPlayer.stop();
      await TrackPlayer.reset();
      setAudioPlaying(false);
      setCurrentAudioId(null);
    } catch (error) {
      // console.log('Stop audio error:', error);
    }
  };

  return (
    <View style={styles.audioPlayerContainer}>
      {/* PLAY / PAUSE */}
      <TouchableOpacity style={styles.audioStyle} onPress={playOrPause}>
        <MusicIcons
          name={isThisPlaying && isAudioPlaying ? 'pause' : 'play'}
          color={
            currentMessage.user._id === user._id
              ? Color.secondaryLoader
              : Color.primaryLoader
          }
          style={styles.iconStyle}
        />
      </TouchableOpacity>

      {/* SLIDER */}
      <View style={styles.sliderContainer}>
        <Slider
          style={styles.musicSlider}
          minimumValue={0}
          maximumValue={duration || 1}
          value={isThisPlaying ? position : 0}
          onSlidingComplete={seekTo}
          thumbTintColor={
            currentMessage.user._id === user._id
              ? Color.secondaryLoader
              : Color.primaryLoader
          }
          minimumTrackTintColor={
            currentMessage.user._id === user._id
              ? Color.secondaryLoader
              : Color.primaryLoader
          }
          maximumTrackTintColor={Color.darkColor}
        />
      </View>

      {/* ICON + TIMER */}
      <View style={styles.musicBox}>
        {isAudioLoading ? (
          <ActivityIndicator
            size={28}
            color={
              currentMessage.user._id === user._id
                ? Color.secondaryLoader
                : Color.primaryLoader
            }
          />
        ) : (
          <MusicIcons
            name="music-note"
            size={28}
            color={
              currentMessage.user._id === user._id
                ? Color.secondaryLoader
                : Color.primaryLoader
            }
          />
        )}

        <Text note style={styles.musicTimer}>
          {isThisPlaying ? buildTime(position) : buildTime(0)}
        </Text>
      </View>
    </View>
  );
};


const iconVisible = () => {
  return <EntypoIcon name="attachment" size={28} color={Color.primary} />;
};

const renderInputToolbar = (inputProps: any) => {
  return <InputToolbar {...inputProps} icon={iconVisible} />;
};

const renderBubble = (props: any) => {
  return (
    <Bubble
      {...props}
      wrapperStyle={{
        right: {
          backgroundColor: Color.primary,
        },
      }}
    />
  );
};

export { RenderAudio, renderInputToolbar, renderBubble };
