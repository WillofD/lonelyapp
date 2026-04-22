import apiClient from './client';
import { HostProfile } from '../../store/slices/hostSlice';

export interface RegisterHostDto {
  name: string;
  gender: string;
  languages: string[];
  bio?: string;
  dateOfBirth?: string;
  interestTags?: string[];
}

export interface UpdateProfileDto {
  name?: string;
  bio?: string;
  languages?: string[];
  interestTags?: string[];
  upiId?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
}

export interface HostEarnings {
  totalEarned: number;
  availableBalance: number;
  pendingBalance: number;
  totalCalls: number;
  totalMinutes: number;
}

export const hostApi = {
  register: async (dto: RegisterHostDto): Promise<{ success: boolean; agentId: string; approvalStatus: string }> => {
    const res = await apiClient.post('/agents/register', dto);
    return res.data;
  },

  getProfile: async (): Promise<HostProfile> => {
    const res = await apiClient.get('/agents/me/profile');
    return res.data;
  },

  updateProfile: async (dto: UpdateProfileDto): Promise<HostProfile> => {
    const res = await apiClient.patch('/agents/me/profile', dto);
    return res.data;
  },

  submitKyc: async (dto: {
    kycIdDocUrl: string;
    kycSelfieUrl: string;
    dateOfBirth: string;
    upiId?: string;
  }): Promise<HostProfile> => {
    const res = await apiClient.post('/agents/me/kyc', dto);
    return res.data;
  },

  completeTraining: async (): Promise<HostProfile> => {
    const res = await apiClient.post('/agents/me/training-complete');
    return res.data;
  },

  setOnlineStatus: async (online: boolean): Promise<HostProfile> => {
    const res = await apiClient.patch('/agents/me/status', { online });
    return res.data;
  },

  getEarnings: async (): Promise<HostEarnings> => {
    const res = await apiClient.get('/agents/me/earnings');
    return res.data;
  },
};
