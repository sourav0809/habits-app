import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppDispatch } from '@/store';
import { LoginPayload, LoginResponse } from '@/types/auth';
import {
    loginStart,
    loginSuccess,
    loginFailure,
    restoreAuthStart,
    restoreAuthSuccess,
    restoreAuthFailure,
    logoutAction,
} from '../reducers/authSlice';

// Mock API Call
const mockLoginApi = (payload: LoginPayload): Promise<LoginResponse> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulated fake login
            if (payload.email && payload.password) {
                resolve({
                    token: 'dummy-token-123456789',
                    user: {
                        id: Math.random().toString(),
                        name: 'Awesome User',
                        email: payload.email,
                    },
                });
            } else {
                reject('Please provide email and password');
            }
        }, 1200);
    });
};

export const login = (payload: LoginPayload) => async (dispatch: AppDispatch) => {
    dispatch(loginStart());
    try {
        const data = await mockLoginApi(payload);
        await AsyncStorage.setItem('auth', JSON.stringify(data));
        dispatch(loginSuccess(data));
    } catch (error) {
        dispatch(loginFailure(error as string));
    }
};

export const restoreAuth = () => async (dispatch: AppDispatch) => {
    dispatch(restoreAuthStart());
    try {
        const data = await AsyncStorage.getItem('auth');
        if (data) {
            const parsedData = JSON.parse(data) as LoginResponse;
            dispatch(restoreAuthSuccess(parsedData));
        } else {
            dispatch(restoreAuthFailure());
        }
    } catch (error) {
        dispatch(restoreAuthFailure());
    }
};

export const logout = () => async (dispatch: AppDispatch) => {
    await AsyncStorage.removeItem('auth');
    dispatch(logoutAction());
};
