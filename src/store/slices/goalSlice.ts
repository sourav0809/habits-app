import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/config/api';
import { UserGoal } from '@/types/habits';

interface GoalState {
    currentGoal: UserGoal | null;
    loading: boolean;
    error: string | null;
}

const initialState: GoalState = {
    currentGoal: null,
    loading: false,
    error: null,
};

export const fetchGoals = createAsyncThunk('goals/fetch', async (_, { rejectWithValue }) => {
    try {
        const response = await api.get<UserGoal>('goals/');
        return response.data;
    } catch (error: any) {
        return rejectWithValue(error.response?.data?.detail || 'Failed to fetch goals');
    }
});

export const updateGoals = createAsyncThunk(
    'goals/update',
    async (payload: { targetWaterMl?: number; targetCalories?: number }, { rejectWithValue }) => {
        try {
            const response = await api.put<UserGoal>('goals/', payload);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to update goals');
        }
    }
);

const goalSlice = createSlice({
    name: 'goals',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchGoals.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchGoals.fulfilled, (state, action) => {
                state.loading = false;
                state.currentGoal = action.payload;
            })
            .addCase(fetchGoals.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(updateGoals.fulfilled, (state, action) => {
                state.currentGoal = action.payload;
            });
    },
});

export default goalSlice.reducer;
