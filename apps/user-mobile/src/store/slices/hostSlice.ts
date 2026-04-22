import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type KycStatus = 'not_submitted' | 'pending' | 'approved' | 'rejected';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type HostStatus = 'active' | 'offline' | 'busy' | 'inactive';

export interface HostProfile {
  id: string;
  name: string;
  phone: string;
  bio?: string;
  gender: string;
  languages: string[];
  interestTags: string[];
  profileImage?: string;
  rating: number;
  totalCalls: number;
  totalMinutes: number;
  status: HostStatus;
  kycStatus: KycStatus;
  approvalStatus: ApprovalStatus;
  trainingCompleted: boolean;
  upiId?: string;
}

export interface HostState {
  profile: HostProfile | null;
  isOnline: boolean;
  incomingCall: {
    callId: string;
    userId: string;
    userName: string;
    callType: 'audio' | 'video';
    channelName: string;
    token: string;
    agoraAppId: string;
  } | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: HostState = {
  profile: null,
  isOnline: false,
  incomingCall: null,
  isLoading: false,
  error: null,
};

const hostSlice = createSlice({
  name: 'host',
  initialState,
  reducers: {
    setHostProfile: (state, action: PayloadAction<HostProfile>) => {
      state.profile = action.payload;
      state.isOnline = action.payload.status === 'active';
      state.isLoading = false;
      state.error = null;
    },
    updateHostProfile: (state, action: PayloadAction<Partial<HostProfile>>) => {
      if (state.profile) {
        state.profile = { ...state.profile, ...action.payload };
      }
    },
    setHostOnline: (state, action: PayloadAction<boolean>) => {
      state.isOnline = action.payload;
      if (state.profile) {
        state.profile.status = action.payload ? 'active' : 'offline';
      }
    },
    setIncomingCall: (state, action: PayloadAction<HostState['incomingCall']>) => {
      state.incomingCall = action.payload;
    },
    clearIncomingCall: state => {
      state.incomingCall = null;
    },
    setHostLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setHostError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearHost: state => {
      state.profile = null;
      state.isOnline = false;
      state.incomingCall = null;
      state.isLoading = false;
      state.error = null;
    },
  },
});

export const {
  setHostProfile,
  updateHostProfile,
  setHostOnline,
  setIncomingCall,
  clearIncomingCall,
  setHostLoading,
  setHostError,
  clearHost,
} = hostSlice.actions;
export default hostSlice.reducer;
