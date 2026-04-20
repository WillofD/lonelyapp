import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAppSelector } from '../store/hooks';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import CallScreen from '../screens/main/CallScreen';
import PostCallRatingScreen from '../screens/main/PostCallRatingScreen';

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Call: {
    callId: string;
    channelName: string;
    token: string;
    agoraAppId: string;
    callType: 'audio' | 'video';
    agentName: string;
    agentImage?: string;
    chargedAmount: number;
    isFirstCall: boolean;
    remainingBalance: number;
  };
  PostCallRating: {
    callId: string;
    agentName: string;
    agentImage?: string;
    duration: number;
    totalCharge: number;
    remainingBalance: number;
  };
};

const Stack = createStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      ) : (
        <>
          <Stack.Screen name="Main" component={MainNavigator} />
          <Stack.Screen
            name="Call"
            component={CallScreen}
            options={{ presentation: 'fullScreenModal', animationEnabled: true }}
          />
          <Stack.Screen
            name="PostCallRating"
            component={PostCallRatingScreen}
            options={{ presentation: 'modal', animationEnabled: true }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

export default RootNavigator;
