import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ENV} from './env';

console.log(ENV.API_URL);

const api = axios.create({
  baseURL: ENV.API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async config => {
    const authData = await AsyncStorage.getItem('auth');
    if (authData) {
      const parsedData = JSON.parse(authData);
      if (parsedData.access_token) {
        config.headers.Authorization = `Bearer ${parsedData.access_token}`;
      }
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

export default api;
