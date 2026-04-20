import apiClient from './client';
import * as SecureStore from 'expo-secure-store';

export const authApi = {
  sendOTP: async (phone: string) => {
    const response = await apiClient.post('/auth/send-otp', { phone });
    return response.data.data as {
      success: boolean;
      message: string;
      expiresIn: number;
      otp?: string; // returned in dev/mock mode
    };
  },

  verifyOTP: async (phone: string, otp: string) => {
    const response = await apiClient.post('/auth/verify-otp', { phone, otp });
    const data = response.data.data as {
      success: boolean;
      user: { id: string; phone: string; name: string | null; isFirstCall: boolean };
      tokens: { accessToken: string; refreshToken: string; expiresIn: number };
    };

    await SecureStore.setItemAsync('accessToken', data.tokens.accessToken);
    await SecureStore.setItemAsync('refreshToken', data.tokens.refreshToken);

    return data;
  },

  refreshToken: async (refreshToken: string) => {
    const response = await apiClient.post('/auth/refresh', { refreshToken });
    const data = response.data.data as { accessToken: string; refreshToken: string };
    await SecureStore.setItemAsync('accessToken', data.accessToken);
    await SecureStore.setItemAsync('refreshToken', data.refreshToken);
    return data;
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('accessToken');
    await SecureStore.deleteItemAsync('refreshToken');
  },
};
