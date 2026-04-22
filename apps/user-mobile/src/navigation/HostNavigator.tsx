import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { COLORS } from '../constants/theme';
import { useAppSelector } from '../store/hooks';

import HostDashboardScreen from '../screens/host/HostDashboardScreen';
import HostRegistrationScreen from '../screens/host/HostRegistrationScreen';
import HostPendingApprovalScreen from '../screens/host/HostPendingApprovalScreen';
import HostTrainingScreen from '../screens/host/HostTrainingScreen';
import HostWalletScreen from '../screens/host/HostWalletScreen';
import HostAvailabilityScreen from '../screens/host/HostAvailabilityScreen';
import HostProfileScreen from '../screens/host/HostProfileScreen';
import CallHistoryScreen from '../screens/main/CallHistoryScreen';

export type HostTabParamList = {
  HostDashboard: undefined;
  HostCalls: undefined;
  HostWallet: undefined;
  HostProfile: undefined;
};

export type HostStackParamList = {
  HostTabs: undefined;
  HostRegistration: undefined;
  HostPendingApproval: undefined;
  HostTraining: { moduleIndex: number };
  HostAvailability: undefined;
};

const Tab = createBottomTabNavigator<HostTabParamList>();
const Stack = createStackNavigator<HostStackParamList>();

const HostTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: {
        backgroundColor: '#0D0E1C',
        borderTopColor: COLORS.border,
        borderTopWidth: 1,
        height: 72,
        paddingBottom: 10,
      },
      tabBarActiveTintColor: '#43C6AC',
      tabBarInactiveTintColor: COLORS.textMuted,
      tabBarIcon: ({ focused, color }) => {
        const icons: Record<string, [string, string]> = {
          HostDashboard: ['grid', 'grid-outline'],
          HostCalls: ['call', 'call-outline'],
          HostWallet: ['wallet', 'wallet-outline'],
          HostProfile: ['person', 'person-outline'],
        };
        const [active, inactive] = icons[route.name] ?? ['ellipse', 'ellipse-outline'];
        return (
          <View style={{
            width: 36, height: 36, borderRadius: 12,
            backgroundColor: focused ? 'rgba(67,198,172,0.15)' : 'transparent',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Ionicons name={(focused ? active : inactive) as any} size={22} color={color} />
          </View>
        );
      },
    })}
  >
    <Tab.Screen name="HostDashboard" component={HostDashboardScreen} options={{ tabBarLabel: 'Dashboard' }} />
    <Tab.Screen name="HostCalls" component={CallHistoryScreen} options={{ tabBarLabel: 'Calls' }} />
    <Tab.Screen name="HostWallet" component={HostWalletScreen} options={{ tabBarLabel: 'Wallet' }} />
    <Tab.Screen name="HostProfile" component={HostProfileScreen} options={{ tabBarLabel: 'Profile' }} />
  </Tab.Navigator>
);

const HostNavigator = () => {
  const hostProfile = useAppSelector(s => s.host.profile);
  const approvalStatus = hostProfile?.approvalStatus;
  const trainingCompleted = hostProfile?.trainingCompleted;

  const getInitialRoute = (): keyof HostStackParamList => {
    if (!hostProfile) return 'HostRegistration';
    if (!trainingCompleted) return 'HostTraining';
    if (approvalStatus !== 'approved') return 'HostPendingApproval';
    return 'HostTabs';
  };

  return (
    <Stack.Navigator
      initialRouteName={getInitialRoute()}
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="HostRegistration" component={HostRegistrationScreen} />
      <Stack.Screen
        name="HostTraining"
        component={HostTrainingScreen}
        initialParams={{ moduleIndex: 0 }}
      />
      <Stack.Screen name="HostPendingApproval" component={HostPendingApprovalScreen} />
      <Stack.Screen name="HostTabs" component={HostTabs} />
      <Stack.Screen name="HostAvailability" component={HostAvailabilityScreen} />
    </Stack.Navigator>
  );
};

export default HostNavigator;
