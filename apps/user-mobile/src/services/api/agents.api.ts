import apiClient from './client';

export interface Agent {
  id: string;
  name: string;
  profileImage: string | null;
  bio: string;
  gender: string;
  age: number;
  status: 'active' | 'busy' | 'offline';
  rating: number;
  totalCalls: number;
  languages: string[];
  specialties: string[];
  isVerified: boolean;
}

export interface AgentsListResponse {
  agents: Agent[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const agentsApi = {
  listAgents: async (params?: { page?: number; language?: string; gender?: string; minRating?: number }) => {
    const response = await apiClient.get('/agents', { params });
    return response.data.data as AgentsListResponse;
  },

  getAvailableAgents: async (params?: { page?: number; language?: string }) => {
    const response = await apiClient.get('/agents/available', { params });
    return response.data.data as AgentsListResponse;
  },

  getAgent: async (id: string) => {
    const response = await apiClient.get(`/agents/${id}`);
    return response.data.data as Agent;
  },

  findMatch: async (preferences?: { language?: string; gender?: string; specialties?: string[] }) => {
    const response = await apiClient.post('/matching/find', preferences || {});
    return response.data.data as {
      agentId: string;
      name: string;
      profileImage: string | null;
      bio: string;
      gender: string;
      age: number;
      rating: number;
      languages: string[];
      specialties: string[];
      totalCalls: number;
      isFirstCall: boolean;
      chargeAmount: number;
      matchReason: string;
    };
  },
};
