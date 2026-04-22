import { configureStore } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers } from 'redux';

// Import slices
import authReducer from './slices/authSlice';
import userReducer from './slices/userSlice';
import agentReducer from './slices/agentSlice';
import walletReducer from './slices/walletSlice';
import callReducer from './slices/callSlice';
import hostReducer from './slices/hostSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  user: userReducer,
  agent: agentReducer,
  wallet: walletReducer,
  call: callReducer,
  host: hostReducer,
});

const persistConfig = {
  key: 'root',
  version: 1,
  storage: AsyncStorage,
  whitelist: ['auth', 'user', 'host'], // Persist auth, user, and host profile
  blacklist: ['agent', 'call'], // Don't persist real-time data
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
