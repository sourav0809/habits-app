import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store';
import { updateGoals, fetchGoals } from '@/store/slices/goalSlice';
import { logout } from '@/screens/Auth/actions/authActions';
import Feather from 'react-native-vector-icons/Feather';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HabitsHeader } from '@/components/HabitsHeader';
import { useNavigation } from '@react-navigation/native';
import { MainTabNavigationProp } from '@/types/navigation';

const formatError = (err: any): string => {
    if (typeof err === 'string') return err;
    if (Array.isArray(err)) {
        return err.map(e => (typeof e === 'object' ? (e.msg || JSON.stringify(e)) : e)).join('\n');
    }
    if (typeof err === 'object' && err !== null) {
        if (err.detail && Array.isArray(err.detail)) return err.detail.map((e: any) => e.msg).join('\n');
        return err.message || JSON.stringify(err);
    }
    return 'An unexpected error occurred';
};

export default function GoalScreen() {
    const dispatch = useAppDispatch();
    const navigation = useNavigation<MainTabNavigationProp>();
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
            Alert.alert('Error', formatError(err));
        }
    };

    return (
        <View className="flex-1 bg-white">
            <HabitsHeader onProfilePress={() => (navigation as any).navigate('Profile')} />
            <ScrollView 
                className="flex-1 bg-gray-50/50"
                contentContainerStyle={{ paddingBottom: 40 }}
            >
                <View className="px-6 py-8">
                    <Text className="text-gray-400 font-black text-[10px] uppercase tracking-widest pl-1 mb-4">Account Configuration</Text>
                    
                    {/* Daily Targets Editor */}
                    <View className="bg-white rounded-[40px] p-8 mb-8 shadow-sm border border-gray-100">
                        <Text className="text-gray-900 font-black text-xl mb-10">Daily Performance Goals</Text>

                        {/* Calories Input */}
                        <View className="mb-8">
                            <View className="flex-row items-center mb-3 justify-between">
                                <Text className="text-gray-400 font-bold text-[10px] uppercase tracking-widest pl-1">Target Calories</Text>
                                <View className="bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">
                                    <Text className="text-emerald-600 font-bold text-[10px]">Kcal / Day</Text>
                                </View>
                            </View>
                            <View className="bg-gray-50 rounded-3xl p-6 border border-gray-100">
                                <TextInput
                                    className="text-gray-900 font-black text-3xl text-center"
                                    keyboardType="numeric"
                                    value={calorieGoal}
                                    onChangeText={setCalorieGoal}
                                    placeholder="2000"
                                />
                            </View>
                        </View>

                        {/* Water Input */}
                        <View className="mb-10">
                            <View className="flex-row items-center mb-3 justify-between">
                                <Text className="text-gray-400 font-bold text-[10px] uppercase tracking-widest pl-1">Target Water</Text>
                                <View className="bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                                    <Text className="text-blue-600 font-bold text-[10px]">Ml / Day</Text>
                                </View>
                            </View>
                            <View className="bg-gray-50 rounded-3xl p-6 border border-gray-100">
                                <TextInput
                                    className="text-gray-900 font-black text-3xl text-center"
                                    keyboardType="numeric"
                                    value={waterGoal}
                                    onChangeText={setWaterGoal}
                                    placeholder="2500"
                                />
                            </View>
                        </View>

                        <TouchableOpacity
                            onPress={handleSave}
                            disabled={loading}
                            className="bg-emerald-500 rounded-3xl py-5 items-center shadow-lg shadow-emerald-200"
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text className="text-white font-black text-lg">Save Changes</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Account Security Action */}
                    <TouchableOpacity
                        onPress={() => dispatch(logout())}
                        className="bg-red-50 rounded-3xl p-5 flex-row items-center justify-center border border-red-50 mb-10"
                    >
                        <Feather name="log-out" size={20} color="#EF4444" className="mr-3" />
                        <Text className="text-red-500 font-black text-lg">Logout Session</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}
