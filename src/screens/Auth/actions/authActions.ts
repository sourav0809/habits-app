import AsyncStorage from '@react-native-async-storage/async-storage';
import {AppDispatch} from '@/store';
import {LoginPayload, LoginResponse} from '@/types/auth';
import api from '@/config/api';
import {
  loginStart,
  loginSuccess,
  loginFailure,
  restoreAuthStart,
  restoreAuthSuccess,
  restoreAuthFailure,
  logoutAction,
  clearError,
} from '../reducers/authSlice';
export {clearError};

const getErrorMessage = (error: any) => {
  const detail = error.response?.data?.detail;
  if (detail) {
    if (typeof detail === 'string') {
      return detail;
    }
    if (Array.isArray(detail)) {
      return detail
        .map((d: any) => d.msg || d.message || JSON.stringify(d))
        .join(', ');
    }
    return JSON.stringify(detail);
  }
  return error.message || 'An error occurred';
};

const mapUser = (user: any) => {
  if (!user) {
    return null;
  }
  return {
    ...user,
    id: user.id || user._id, // Normalize Mongo's _id to frontend's id
  };
};

export const login =
  (payload: LoginPayload) => async (dispatch: AppDispatch) => {
    dispatch(loginStart());
    try {
      console.log(
        'Login request:',
        api.defaults.baseURL + 'auth/login',
        payload,
      );
      const response = await api.post<LoginResponse>('auth/login', payload);
      const data = response.data;
      if (data.user) {
        data.user = mapUser(data.user);
      }

      await AsyncStorage.setItem('auth', JSON.stringify(data));
      dispatch(loginSuccess(data));
    } catch (error: any) {
      console.error('Login error detail:', error.response?.data || error);
      dispatch(loginFailure(getErrorMessage(error)));
    }
  };

export const restoreAuth = () => async (dispatch: AppDispatch) => {
  dispatch(restoreAuthStart());
  try {
    const data = await AsyncStorage.getItem('auth');
    if (data) {
      const parsedData = JSON.parse(data) as LoginResponse;
      // Hit backend `/me` endpoint attached with intercepted access_token
      const response = await api.get('auth/me');

      const refreshedData: LoginResponse = {
        access_token: parsedData.access_token,
        user: mapUser(response.data),
      };

      await AsyncStorage.setItem('auth', JSON.stringify(refreshedData));
      dispatch(restoreAuthSuccess(refreshedData));
    } else {
      dispatch(restoreAuthFailure());
    }
  } catch (error) {
    await AsyncStorage.removeItem('auth');
    dispatch(restoreAuthFailure());
  }
};

export const register = (payload: any) => async (dispatch: AppDispatch) => {
  dispatch(loginStart());
  try {
    console.log(
      'Register request:',
      api.defaults.baseURL + 'auth/register',
      payload,
    );
    const response = await api.post<LoginResponse>('auth/register', payload);
    const data = response.data;
    if (data.user) {
      data.user = mapUser(data.user);
    }

    await AsyncStorage.setItem('auth', JSON.stringify(data));
    dispatch(loginSuccess(data));
  } catch (error: any) {
    console.error('Register error detail:', error.response?.data || error);
    dispatch(loginFailure(getErrorMessage(error)));
  }
};

export const logout = () => async (dispatch: AppDispatch) => {
  await AsyncStorage.removeItem('auth');
  dispatch(logoutAction());
};
