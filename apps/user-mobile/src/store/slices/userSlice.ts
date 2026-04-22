import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id: string;
  phoneNumber: string;
  name?: string;
  language: string;
  isFirstCall: boolean;
  createdAt: string;
  role: 'user' | 'host';
  agentId?: string | null;
}

export interface UserState {
  currentUser: User | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: UserState = {
  currentUser: null,
  isLoading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.currentUser) {
        state.currentUser = { ...state.currentUser, ...action.payload };
      }
    },
    setUserLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setUserError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearUser: state => {
      state.currentUser = null;
      state.isLoading = false;
      state.error = null;
    },
  },
});

export const { setUser, updateUser, setUserLoading, setUserError, clearUser } = userSlice.actions;
export default userSlice.reducer;
