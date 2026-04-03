import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { LoginResponse } from '@/types/auth';

interface AuthState {
    token: string | null;
    user: LoginResponse['user'] | null;
    loadingAuth: boolean;
    loading: boolean;
    error: string | null;
    isAuthenticated: boolean;
}

const initialState: AuthState = {
    token: null,
    user: null,
    loadingAuth: true,
    loading: false,
    error: null,
    isAuthenticated: false,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        loginSuccess: (state, action: PayloadAction<LoginResponse>) => {
            state.loading = false;
            state.token = action.payload.access_token;
            state.user = action.payload.user;
            state.isAuthenticated = true;
            state.error = null;
        },
        loginFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
            state.isAuthenticated = false;
        },
        restoreAuthStart: (state) => {
            state.loadingAuth = true;
        },
        restoreAuthSuccess: (state, action: PayloadAction<LoginResponse>) => {
            state.token = action.payload.access_token;
            state.user = action.payload.user;
            state.isAuthenticated = true;
            state.loadingAuth = false;
        },
        restoreAuthFailure: (state) => {
            state.token = null;
            state.user = null;
            state.isAuthenticated = false;
            state.loadingAuth = false;
        },
        logoutAction: (state) => {
            state.token = null;
            state.user = null;
            state.isAuthenticated = false;
            state.error = null;
        },
        clearError: (state) => {
            state.error = null;
        },
    },
});

export const {
    loginStart,
    loginSuccess,
    loginFailure,
    restoreAuthStart,
    restoreAuthSuccess,
    restoreAuthFailure,
    logoutAction,
    clearError,
} = authSlice.actions;

export default authSlice.reducer;
