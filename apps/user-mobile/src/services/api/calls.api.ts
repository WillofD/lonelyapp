import apiClient from './client';

export const callsApi = {
  initiateCall: async (agentId: string, callType: 'audio' | 'video') => {
    const response = await apiClient.post('/calls/initiate', { agentId, callType });
    return response.data.data as {
      callId: string;
      channelName: string;
      token: string;
      agoraAppId: string;
      chargedAmount: number;
      isFirstCall: boolean;
      remainingBalance: number;
    };
  },

  endCall: async (callId: string) => {
    const response = await apiClient.post(`/calls/${callId}/end`);
    return response.data.data as {
      success: boolean;
      duration: number;
      totalCharge: number;
      remainingBalance: number;
    };
  },

  rateCall: async (callId: string, rating: number, review?: string, tags?: string[]) => {
    const response = await apiClient.post(`/calls/${callId}/rate`, { rating, review, tags });
    return response.data.data as { success: boolean; ratingId: string; agentNewRating: number };
  },

  getHistory: async () => {
    const response = await apiClient.get('/calls/history');
    return response.data.data as any[];
  },
};
