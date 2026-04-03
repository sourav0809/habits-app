import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store';
import { updateGoals, fetchGoals } from '@/store/slices/goalSlice';
import { logout } from '@/screens/Auth/actions/authActions';
import Feather from 'react-native-vector-icons/Feather';

export default function GoalScreen() {
    const dispatch = useAppDispatch();
    const { currentGoal, loading } = useAppSelector(state => state.goals);
    const { user } = useAppSelector(state => state.auth);

    const [waterGoal, setWaterGoal] = useState(currentGoal?.targetWaterMl.toString() || '2000');
    const [calorieGoal, setCalorieGoal] = useState(currentGoal?.targetCalories.toString() || '2000');

    useEffect(() => {
        if (!currentGoal) {
            dispatch(fetchGoals());
        }
    }, [dispatch, currentGoal]);

    useEffect(() => {
        if (currentGoal) {
            setWaterGoal(currentGoal.targetWaterMl.toString());
            setCalorieGoal(currentGoal.targetCalories.toString());
        }
    }, [currentGoal]);

    const handleSave = async () => {
        try {
            await dispatch(updateGoals({
                targetWaterMl: parseFloat(waterGoal),
                targetCalories: parseFloat(calorieGoal),
            })).unwrap();
            Alert.alert('Success', 'Goals updated successfully');
        } catch (err: any) {
            Alert.alert('Error', err || 'Failed to update goals');
        }
    };

    return (
        <ScrollView className="flex-1 bg-gray-50">
            <View className="px-6 pt-16 pb-8 bg-white rounded-b-[40px] shadow-sm shadow-emerald-100">
                <Text className="text-gray-400 font-medium mb-1">Your Targets</Text>
                <Text className="text-3xl font-bold text-gray-900 mb-8">Personal Goals</Text>
            </View>

            <View className="px-6 -mt-6">
                {/* Profile Card */}
                <View className="bg-white rounded-3xl p-6 mb-6 shadow-sm shadow-gray-100 border border-gray-100 flex-row items-center">
                    <View className="w-12 h-12 bg-emerald-100 rounded-2xl items-center justify-center mr-4">
                        <Text className="text-emerald-600 font-bold text-xl">{user?.name?.charAt(0) || 'U'}</Text>
                    </View>
                    <View className="flex-1">
                        <Text className="text-gray-900 font-bold text-lg">{user?.name || 'User'}</Text>
                        <Text className="text-gray-400 text-sm font-medium">{user?.email}</Text>
                    </View>
                </View>

                {/* Goals Settings */}
                <View className="bg-white rounded-3xl p-6 mb-6 shadow-sm shadow-gray-100 border border-gray-100">
                    <Text className="text-gray-900 font-bold mb-6 text-lg">Daily Targets</Text>

                    {/* Calorie Goal */}
                    <View className="mb-6">
                        <View className="flex-row items-center mb-2">
                            <Feather name="activity" size={20} color="#10B981" className="mr-2" />
                            <Text className="text-gray-700 font-bold text-lg">Daily Calorie Goal</Text>
                        </View>
                        <View className="flex-row items-center bg-gray-50 rounded-2xl p-4 border border-gray-100">
                            <TextInput
                                className="flex-1 text-gray-900 font-bold text-lg"
                                keyboardType="numeric"
                                value={calorieGoal}
                                onChangeText={setCalorieGoal}
                                placeholder="e.g. 2000"
                            />
                            <Text className="text-gray-400 font-bold uppercase ml-2">kcal</Text>
                        </View>
                    </View>

                    {/* Water Goal */}
                    <View className="mb-6">
                        <View className="flex-row items-center mb-2">
                            <Feather name="droplet" size={20} color="#3B82F6" className="mr-2" />
                            <Text className="text-gray-700 font-bold text-lg">Daily Water Goal</Text>
                        </View>
                        <View className="flex-row items-center bg-gray-50 rounded-2xl p-4 border border-gray-100">
                            <TextInput
                                className="flex-1 text-gray-900 font-bold text-lg"
                                keyboardType="numeric"
                                value={waterGoal}
                                onChangeText={setWaterGoal}
                                placeholder="e.g. 2500"
                            />
                            <Text className="text-gray-400 font-bold uppercase ml-2">ml</Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={loading}
                        className="bg-emerald-500 rounded-3xl py-4 items-center shadow-lg shadow-emerald-100 mt-2"
                    >
                        {loading ? <ActivityIndicator color="#fff" /> : <Text className="text-white font-bold text-lg">Save Targets</Text>}
                    </TouchableOpacity>
                </View>

                {/* Account Actions */}
                <TouchableOpacity
                    onPress={() => dispatch(logout())}
                    className="bg-red-50 rounded-3xl p-6 items-center border border-red-100 mb-20"
                >
                    <View className="flex-row items-center">
                        <Feather name="log-out" size={20} color="#EF4444" className="mr-2" />
                        <Text className="text-red-500 font-bold text-lg">Sign Out</Text>
                    </View>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}
