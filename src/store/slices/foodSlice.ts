import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/config/api';
import dayjs from 'dayjs';
import { UserFood, FoodConsumption } from '@/types/habits';

interface FoodState {
    catalog: UserFood[];
    logs: FoodConsumption[];
    loading: boolean;
    error: string | null;
    totalCaloriesToday: number;
}

const initialState: FoodState = {
    catalog: [],
    logs: [],
    loading: false,
    error: null,
    totalCaloriesToday: 0,
};

export const fetchFoodCatalog = createAsyncThunk('food/fetchCatalog', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get<UserFood[]>('foods/catalog');
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data?.detail || 'Failed to fetch food catalog');
    }
});

export const addFoodToCatalog = createAsyncThunk(
    'food/addToCatalog',
    async (payload: { name: string; calories_per_gram: number; default_quantity: number }, { rejectWithValue }) => {
        try {
            const response = await api.post<UserFood>('foods/catalog', payload);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to add food to catalog');
        }
    }
);

export const logFoodConsumption = createAsyncThunk(
    'food/log',
    async (payload: { food_id: string; quantity: number; log_time?: string }, { rejectWithValue }) => {
        try {
            const response = await api.post<FoodConsumption>('foods/logs', payload);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to log food consumption');
        }
    }
);

export const fetchFoodLogs = createAsyncThunk(
    'food/fetchLogs',
    async (params: { start_date: string; end_date: string }, { rejectWithValue }) => {
        try {
            const response = await api.get<FoodConsumption[]>('foods/logs', { params });
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to fetch food logs');
        }
    }
);

export const updateFoodLog = createAsyncThunk(
    'food/updateLog',
    async (payload: { log_id: string; quantity: number; log_time?: string }, { rejectWithValue }) => {
        try {
            const { log_id, ...rest } = payload;
            const response = await api.patch<FoodConsumption>(`foods/logs/${log_id}`, rest);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to update food log');
        }
    }
);

export const deleteFoodLog = createAsyncThunk(
    'food/deleteLog',
    async (log_id: string, { rejectWithValue }) => {
        try {
            await api.delete(`foods/logs/${log_id}`);
            return log_id;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to delete food log');
        }
    }
);

const foodSlice = createSlice({
    name: 'food',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchFoodCatalog.pending, (state) => { state.loading = true; })
            .addCase(fetchFoodCatalog.fulfilled, (state, action) => {
                state.loading = false;
                state.catalog = action.payload;
            })
            .addCase(addFoodToCatalog.fulfilled, (state, action) => {
                state.catalog.unshift(action.payload);
            })
            .addCase(logFoodConsumption.fulfilled, (state, action) => {
                state.logs.unshift(action.payload);
                state.totalCaloriesToday += action.payload.totalCalories;
            })
            .addCase(fetchFoodLogs.fulfilled, (state, action) => {
                state.logs = action.payload;
                state.totalCaloriesToday = action.payload
                    .filter(log => dayjs(log.dateAndTime).isSame(dayjs(), 'day'))
                    .reduce((sum, log) => sum + log.totalCalories, 0);
            })
            .addCase(updateFoodLog.fulfilled, (state, action) => {
                const index = state.logs.findIndex(log => log.id === action.payload.id);
                if (index !== -1) {
                    state.logs[index] = action.payload;
                }
                // Recalculate today's total
                state.totalCaloriesToday = state.logs
                    .filter(log => dayjs(log.dateAndTime).isSame(dayjs(), 'day'))
                    .reduce((sum, log) => sum + log.totalCalories, 0);
            })
            .addCase(deleteFoodLog.fulfilled, (state, action) => {
                state.logs = state.logs.filter(log => log.id !== action.payload);
                // Recalculate today's total
                state.totalCaloriesToday = state.logs
                    .filter(log => dayjs(log.dateAndTime).isSame(dayjs(), 'day'))
                    .reduce((sum, log) => sum + log.totalCalories, 0);
            });
    },
});

export default foodSlice.reducer;
