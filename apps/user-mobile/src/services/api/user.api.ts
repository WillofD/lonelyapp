import apiClient from './client';

export interface UserProfile {
  id: string;
  phoneNumber: string;
  name?: string;
  language: string;
  isFirstCall: boolean;
  createdAt: string;
}

export const userApi = {
  getProfile: async () => {
    const response = await apiClient.get<{ data: UserProfile }>('/users/me');
    return response.data.data;
  },

  updateLanguage: async (language: string) => {
    const response = await apiClient.patch<{ data: UserProfile }>('/users/me', { language });
    return response.data.data;
  },

  updateProfile: async (data: Partial<UserProfile>) => {
    const response = await apiClient.patch<{ data: UserProfile }>('/users/me', data);
    return response.data.data;
  },
};
