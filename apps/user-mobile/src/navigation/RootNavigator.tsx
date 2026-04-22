import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAppSelector } from '../store/hooks';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import HostNavigator from './HostNavigator';
import CallScreen from '../screens/main/CallScreen';
import PostCallRatingScreen from '../screens/main/PostCallRatingScreen';
import LanguageSettingsScreen from '../screens/main/LanguageSettingsScreen';
import AgentDetailScreen from '../screens/main/AgentDetailScreen';

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Host: undefined;
  LanguageSettings: undefined;
  AgentDetail: {
    agentId: string;
    agentName: string;
    agentImage?: string;
  };
  Call: {
    callId: string;
    channelName: string;
    token: string;
    agoraAppId: string;
    callType: 'audio' | 'video';
    agentId: string;
    agentName: string;
    agentImage?: string;
    chargedAmount: number;
    isFirstCall: boolean;
    remainingBalance: number;
    language: string;
    triedAgentIds?: string[];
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
  const role = useAppSelector(state => state.user.currentUser?.role);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      ) : role === 'host' ? (
        <>
          <Stack.Screen name="Host" component={HostNavigator} />
        </>
      ) : (
        <>
          <Stack.Screen name="Main" component={MainNavigator} />
          <Stack.Screen
            name="LanguageSettings"
            component={LanguageSettingsScreen}
            options={{ presentation: 'modal', animationEnabled: true, headerShown: false }}
          />
          <Stack.Screen
            name="AgentDetail"
            component={AgentDetailScreen}
            options={{ headerShown: false, animationEnabled: true }}
          />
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
