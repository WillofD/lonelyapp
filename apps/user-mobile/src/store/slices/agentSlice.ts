import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Agent {
  id: string;
  name: string;
  age: number;
  bio?: string;
  profileImage: string;
  languages: string[];
  rating: number;
  totalCalls: number;
  isOnline: boolean;
}

export interface AgentState {
  agents: Agent[];
  selectedAgent: Agent | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AgentState = {
  agents: [],
  selectedAgent: null,
  isLoading: false,
  error: null,
};

const agentSlice = createSlice({
  name: 'agent',
  initialState,
  reducers: {
    setAgents: (state, action: PayloadAction<Agent[]>) => {
      state.agents = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    addAgents: (state, action: PayloadAction<Agent[]>) => {
      state.agents = [...state.agents, ...action.payload];
      state.isLoading = false;
    },
    setSelectedAgent: (state, action: PayloadAction<Agent | null>) => {
      state.selectedAgent = action.payload;
    },
    updateAgentStatus: (state, action: PayloadAction<{ agentId: string; isOnline: boolean }>) => {
      const agent = state.agents.find(a => a.id === action.payload.agentId);
      if (agent) {
        agent.isOnline = action.payload.isOnline;
      }
      if (state.selectedAgent?.id === action.payload.agentId) {
        state.selectedAgent.isOnline = action.payload.isOnline;
      }
    },
    setAgentLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setAgentError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearAgents: state => {
      state.agents = [];
      state.selectedAgent = null;
      state.isLoading = false;
      state.error = null;
    },
  },
});

export const {
  setAgents,
  addAgents,
  setSelectedAgent,
  updateAgentStatus,
  setAgentLoading,
  setAgentError,
  clearAgents,
} = agentSlice.actions;
export default agentSlice.reducer;
