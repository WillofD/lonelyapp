import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CallState {
  currentCallId: string | null;
  agentId: string | null;
  callType: 'video' | 'audio' | null;
  callStatus: 'idle' | 'calling' | 'ringing' | 'active' | 'ended';
  callStartTime: number | null;
  callDuration: number;
  agoraToken: string | null;
  channelName: string | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: CallState = {
  currentCallId: null,
  agentId: null,
  callType: null,
  callStatus: 'idle',
  callStartTime: null,
  callDuration: 0,
  agoraToken: null,
  channelName: null,
  isLoading: false,
  error: null,
};

const callSlice = createSlice({
  name: 'call',
  initialState,
  reducers: {
    initiateCall: (
      state,
      action: PayloadAction<{
        agentId: string;
        callType: 'video' | 'audio';
      }>,
    ) => {
      state.agentId = action.payload.agentId;
      state.callType = action.payload.callType;
      state.callStatus = 'calling';
      state.isLoading = true;
    },
    setCallData: (
      state,
      action: PayloadAction<{
        callId: string;
        agoraToken: string;
        channelName: string;
      }>,
    ) => {
      state.currentCallId = action.payload.callId;
      state.agoraToken = action.payload.agoraToken;
      state.channelName = action.payload.channelName;
      state.callStatus = 'ringing';
      state.isLoading = false;
    },
    startCall: state => {
      state.callStatus = 'active';
      state.callStartTime = Date.now();
      state.callDuration = 0;
    },
    updateCallDuration: (state, action: PayloadAction<number>) => {
      state.callDuration = action.payload;
    },
    endCall: state => {
      state.callStatus = 'ended';
    },
    resetCall: state => {
      return initialState;
    },
    setCallLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setCallError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
  },
});

export const {
  initiateCall,
  setCallData,
  startCall,
  updateCallDuration,
  endCall,
  resetCall,
  setCallLoading,
  setCallError,
} = callSlice.actions;
export default callSlice.reducer;
