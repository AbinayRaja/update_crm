import {StyleSheet} from 'react-native';
import {Color} from '../../styles';

const styles = StyleSheet.create({
  imageStyle: {
    height: 25,
    margin: 6,
    width: 25,
  },

  imageView: {
    alignItems: 'center',
    flexDirection: 'row',
  },

  textStyle: {
    marginHorizontal: 5,
    textAlign: 'center',
  },

  audioStyle: {
    justifyContent: 'flex-start',
  },

  playerView: {
    height: 180,
    borderRadius: 20,
    margin: 3,
  },

  iconStyle: {
    marginTop: 12,
    marginLeft: 10,
    fontSize: 25,
  },

  recorder: {
    width: 25,
    height: 25,
    alignSelf: 'center',
    resizeMode: 'contain',
  },

  micIcon: {
    fontSize: 25,
    marginRight: 10,
    color: Color.primary,
  },
  recorderStyle: {
    alignItems: 'center',
    margin: 10,
    justifyContent: 'center',
  },
  audioPlayerContainer: {
    flexDirection: 'row',
  },
  sliderContainer: {
    width: 180,
    marginTop: 5,
  },
  musicSlider: {
    width: '100%',
    height: 40,
  },
  musicBox: {
    width: 40,
    height: 40,
    marginTop: 5,
    marginRight: 5,
    marginBottom: 3,
  },
  musicIcon: {
    marginTop: 8,
    marginLeft: 10,
    justifyContent: 'center',
  },
  musicTimer: {
    fontSize: 10,
    textAlign: 'center',
  },
});

export default styles;
