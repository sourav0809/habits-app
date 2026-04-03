import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../screens/Auth/reducers/authSlice';
import foodReducer from './slices/foodSlice';
import waterReducer from './slices/waterSlice';
import goalReducer from './slices/goalSlice';
import { useDispatch, useSelector } from 'react-redux';
import type { TypedUseSelectorHook } from 'react-redux';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        food: foodReducer,
        water: waterReducer,
        goals: goalReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
