import analytics from '@react-native-firebase/analytics';

export const TrackEvent = (eventName: string, params: any) => {
  analytics().logEvent(eventName, params);
};

// export const TrackScreen = (screenName: string) => {
//   analytics().setCurrentScreen(screenName);
// };

export const TrackScreen = (screenName: string) => {
  analytics().logScreenView({screen_name: screenName});
};
