import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import SplashScreen from '../screens/auth/SplashScreen';
import OnboardingScreen from '../screens/auth/OnboardingScreen';
import PhoneLoginScreen from '../screens/auth/PhoneLoginScreen';
import OTPVerificationScreen from '../screens/auth/OTPVerificationScreen';
import LanguageSelectionScreen from '../screens/auth/LanguageSelectionScreen';
import RolePickerScreen from '../screens/auth/RolePickerScreen';

export type AuthStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  PhoneLogin: undefined;
  OTPVerification: { phoneNumber: string };
  LanguageSelection: {
    accessToken: string;
    refreshToken: string;
    userId: string;
    phoneNumber: string;
    isFirstCall: boolean;
  };
  RolePicker: {
    accessToken: string;
    refreshToken: string;
    userId: string;
    phoneNumber: string;
    isFirstCall: boolean;
    language: string;
  };
};

const Stack = createStackNavigator<AuthStackParamList>();

const AuthNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="PhoneLogin" component={PhoneLoginScreen} />
      <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
      <Stack.Screen name="LanguageSelection" component={LanguageSelectionScreen} />
      <Stack.Screen name="RolePicker" component={RolePickerScreen} />
    </Stack.Navigator>
  );
};

export default AuthNavigator;
