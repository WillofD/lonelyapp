import apiClient from './client';

export interface UpdateLanguagesRequest {
  languages: string[];
}

export interface UserProfile {
  id: string;
  phoneNumber: string;
  name?: string;
  languages: string[];
  isFirstCall: boolean;
  createdAt: string;
}

export const userApi = {
  getProfile: async () => {
    const response = await apiClient.get<{ data: UserProfile }>('/users/me');
    return response.data.data;
  },

  updateLanguages: async (data: UpdateLanguagesRequest) => {
    const response = await apiClient.patch<{ data: UserProfile }>('/users/me/languages', data);
    return response.data.data;
  },

  updateProfile: async (data: Partial<UserProfile>) => {
    const response = await apiClient.patch<{ data: UserProfile }>('/users/me', data);
    return response.data.data;
  },
};
