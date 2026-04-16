import apiClient from './client';

export interface SendOTPRequest {
  phoneNumber: string;
}

export interface SendOTPResponse {
  success: boolean;
  message: string;
  expiresIn: number;
}

export interface VerifyOTPRequest {
  phoneNumber: string;
  otp: string;
}

export interface VerifyOTPResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    phoneNumber: string;
    isFirstCall: boolean;
    languages: string[];
  };
  isNewUser: boolean;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

export const authApi = {
  sendOTP: async (data: SendOTPRequest) => {
    const response = await apiClient.post<{ data: SendOTPResponse }>('/auth/send-otp', data);
    return response.data.data;
  },

  verifyOTP: async (data: VerifyOTPRequest) => {
    const response = await apiClient.post<{ data: VerifyOTPResponse }>('/auth/verify-otp', data);
    return response.data.data;
  },

  refreshToken: async (data: RefreshTokenRequest) => {
    const response = await apiClient.post<{ data: RefreshTokenResponse }>(
      '/auth/refresh',
      data,
    );
    return response.data.data;
  },

  logout: async () => {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },
};
