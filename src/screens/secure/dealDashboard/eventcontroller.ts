import { Navigation } from 'react-native-navigation';

export const eventcontroller =(callback:any) =>{
    const navigationEventListener = Navigation.events().registerNavigationButtonPressedListener(callback);
    return () => {
      navigationEventListener.remove();
    };
}