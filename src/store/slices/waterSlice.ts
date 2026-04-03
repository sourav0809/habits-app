import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/config/api';
import dayjs from 'dayjs';
import { WaterConsumption } from '@/types/habits';

interface WaterState {
    logs: WaterConsumption[];
    loading: boolean;
    error: string | null;
    totalToday: number;
}

const initialState: WaterState = {
    logs: [],
    loading: false,
    error: null,
    totalToday: 0,
};

export const logWater = createAsyncThunk(
    'water/log',
    async (payload: { amount_ml: number; intake_time?: string }, { rejectWithValue }) => {
        try {
            const response = await api.post<WaterConsumption>('water/logs', payload);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to log water');
        }
    }
);

export const fetchWaterLogs = createAsyncThunk(
    'water/fetchLogs',
    async (params: { start_date: string; end_date: string }, { rejectWithValue }) => {
        try {
            const response = await api.get<WaterConsumption[]>('water/logs', { params });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch water logs');
        }
    }
);

const waterSlice = createSlice({
    name: 'water',
    initialState,
    reducers: {
        resetWaterToday: (state) => {
            state.totalToday = 0;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(logWater.pending, (state) => {
                state.loading = true;
            })
            .addCase(logWater.fulfilled, (state, action) => {
                state.loading = false;
                state.logs.unshift(action.payload);
                state.totalToday += action.payload.amountMl;
            })
            .addCase(logWater.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(fetchWaterLogs.fulfilled, (state, action) => {
                state.logs = action.payload;
                state.totalToday = action.payload
                    .filter(log => dayjs(log.dateAndTime).isSame(dayjs(), 'day'))
                    .reduce((sum, log) => sum + log.amountMl, 0);
            });
    },
});

export const { resetWaterToday } = waterSlice.actions;
export default waterSlice.reducer;
