import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { store, persistor } from './src/store';
import { useAppSelector } from './src/store/hooks';
import RootNavigator from './src/navigation/RootNavigator';
import { socketService } from './src/services/socket/SocketService';
import { ActivityIndicator, View } from 'react-native';

const SocketManager = () => {
  const accessToken = useAppSelector(s => s.auth.accessToken);
  const isAuthenticated = useAppSelector(s => s.auth.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated && accessToken) {
      socketService.connect(accessToken);
    } else {
      socketService.disconnect();
    }
  }, [isAuthenticated, accessToken]);

  // Only disconnect on true unmount (app close), not on every dep change
  useEffect(() => {
    return () => { socketService.disconnect(); };
  }, []);

  return null;
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <PersistGate
          loading={
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="large" color="#FF6B9D" />
            </View>
          }
          persistor={persistor}
        >
          <SafeAreaProvider>
            <NavigationContainer>
              <SocketManager />
              <RootNavigator />
              <StatusBar style="auto" />
            </NavigationContainer>
          </SafeAreaProvider>
        </PersistGate>
      </Provider>
    </GestureHandlerRootView>
  );
}
