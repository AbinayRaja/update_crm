import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

const BAR_WIDTH = 300; // container width

const ProgressBar = ({ conversionRate = 0 }) => {
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const clampedValue = Math.min(Math.max(conversionRate, 0), 100);

    Animated.timing(progressAnim, {
      toValue: (clampedValue / 100) * BAR_WIDTH,
      duration: 1200,
      useNativeDriver: false,
    }).start();
  }, [conversionRate]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.barWrapper}>
        <View style={styles.container}>
          <Animated.View style={[styles.fill, { width: progressAnim }]} />
        </View>

        <Animated.View
          style={[styles.circle, { transform: [{ translateX: progressAnim }] }]}
        />
      </View>

      {/* <Text style={styles.text}>{conversionRate}%</Text> */}
    </View>
  );
};

export default ProgressBar;
// const styles = StyleSheet.create({
//   wrapper: {
//     marginTop: 12,
//   },
//   container: {
//     width: BAR_WIDTH,
//     height: 20,
//     backgroundColor: '#e5e5e5',
//     borderRadius: 6,
//     overflow: 'hidden',
//     justifyContent: 'center',
//   },
//   fill: {
//     height: 20,
//     backgroundColor: 'green',
//     borderRadius: 6,
//   },
//   circle: {
//     position: 'absolute',
//     width: 24,
//     height: 24,
//     borderRadius: 12,
//     backgroundColor: 'green',
//     // top: -5,
//     marginLeft: -12, // center align
//     borderWidth: 3,
//     borderColor: '#000',
//     zIndex: 1,

//   },
//   text: {
//     marginTop: 6,
//     fontWeight: '600',
//   },
// });
const BAR_HEIGHT = 20;
const CIRCLE_SIZE = 27;

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 20,
  },

  barWrapper: {
    width: BAR_WIDTH,
    position: 'relative',
  },

  container: {
    height: BAR_HEIGHT,
    backgroundColor: '#e5e5e5',
    borderRadius: 6,
    borderColor: 'gray',
    borderWidth: 0.5,
    overflow: 'hidden',
  },

  fill: {
    height: BAR_HEIGHT,
    backgroundColor: 'green',
    borderRadius: 6,
    borderColor: 'gray',
  },

  circle: {
    position: 'absolute',
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    // backgroundColor: 'green',
    backgroundColor: 'green',

    top: -CIRCLE_SIZE / 3 + BAR_HEIGHT / 4,

    marginLeft: -CIRCLE_SIZE / 2,
    borderWidth: 3,
    borderColor: '#fff',
    zIndex: 10,
  },

  text: {
    marginTop: 8,
    fontWeight: '600',
  },
});
