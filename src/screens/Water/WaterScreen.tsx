import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, SafeAreaView, Platform, Alert } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store';
import { logWater } from '@/store/slices/waterSlice';
import Feather from 'react-native-vector-icons/Feather';
import dayjs from 'dayjs';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function WaterScreen() {
    const dispatch = useAppDispatch();
    const { totalToday, logs } = useAppSelector(state => state.water);
    const { currentGoal } = useAppSelector(state => state.goals);

    const [manualAmount, setManualAmount] = useState('');
    const [intakeTime, setIntakeTime] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

    const goal = currentGoal?.targetWaterMl || 2000;
    const progress = Math.min(totalToday / goal, 1);
    const percentage = Math.round(progress * 100);

    const handleAddWater = (amount: number, customTime?: Date) => {
        dispatch(logWater({
            amount_ml: amount,
            intake_time: (customTime || new Date()).toISOString(),
        }));
        Alert.alert('Hydrated!', `Added ${amount}ml of water.`);
        setManualAmount('');
    };

    const handleManualSubmit = () => {
        const amount = parseInt(manualAmount, 10);
        if (isNaN(amount) || amount <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid amount in ml.');
            return;
        }
        handleAddWater(amount, intakeTime);
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <ScrollView className="flex-1 bg-gray-50/50 pb-10">
                {/* Header & Main Visual */}
                <View className="px-6 pt-4 pb-12 bg-white rounded-b-[48px] shadow-sm shadow-blue-100 mb-8 items-center">
                    <View className="w-full mb-8">
                        <Text className="text-gray-400 font-medium mb-1">Hydration Tracker</Text>
                        <Text className="text-3xl font-bold text-gray-900">Hydro Dashboard</Text>
                    </View>

                    <View className="w-64 h-64 rounded-full border-8 border-blue-50 items-center justify-center relative overflow-hidden bg-white shadow-xl shadow-blue-100">
                        <View
                            className="absolute bottom-0 left-0 right-0 bg-blue-500/10"
                            style={{ height: `${percentage}%` }}
                        />
                        <View className="items-center z-10">
                            <View className="bg-blue-50 w-16 h-16 rounded-3xl items-center justify-center mb-4">
                                <Feather name="droplet" size={32} color="#3B82F6" />
                            </View>
                            <Text className="text-4xl font-extrabold text-gray-900">{totalToday}</Text>
                            <Text className="text-gray-400 font-bold tracking-widest uppercase text-[10px]">ml / {goal} ml</Text>
                        </View>
                    </View>
                </View>

                {/* Logging Section */}
                <View className="px-6">
                    <View className="bg-white rounded-[32px] p-6 mb-8 shadow-sm border border-gray-50">
                        <Text className="text-gray-900 font-bold mb-4">Quick Add</Text>
                        <View className="flex-row justify-between mb-8">
                            {[250, 500, 750].map((amount) => (
                                <TouchableOpacity
                                    key={amount}
                                    onPress={() => handleAddWater(amount)}
                                    className="bg-blue-50/50 rounded-2xl p-4 items-center flex-1 mx-1 border border-blue-50"
                                >
                                    <View className="bg-white w-8 h-8 rounded-lg items-center justify-center mb-2 shadow-sm">
                                        <Feather name="plus" size={16} color="#3B82F6" />
                                    </View>
                                    <Text className="text-blue-600 font-bold">{amount}</Text>
                                    <Text className="text-blue-400 text-[10px] font-bold">ML</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text className="text-gray-900 font-bold mb-4">Manual Recording</Text>
                        <View className="flex-row items-center bg-gray-50 rounded-2xl p-2 mb-4 border border-gray-100">
                            <TextInput
                                className="flex-1 p-3 text-gray-900 font-bold text-lg"
                                placeholder="Enter amount..."
                                placeholderTextColor="#9CA3AF"
                                keyboardType="numeric"
                                value={manualAmount}
                                onChangeText={setManualAmount}
                            />
                            <TouchableOpacity
                                onPress={handleManualSubmit}
                                className="bg-blue-500 rounded-xl px-6 py-3 shadow-md shadow-blue-200"
                            >
                                <Text className="text-white font-bold">Log</Text>
                            </TouchableOpacity>
                        </View>

                        <View className="flex-row items-center justify-between px-1">
                            <TouchableOpacity
                                onPress={() => setShowDatePicker(true)}
                                className="flex-row items-center"
                            >
                                <Feather name="calendar" size={14} color="#6B7280" />
                                <Text className="ml-2 text-gray-500 font-bold text-xs">{dayjs(intakeTime).format('MMM DD')}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setShowTimePicker(true)}
                                className="flex-row items-center"
                            >
                                <Feather name="clock" size={14} color="#6B7280" />
                                <Text className="ml-2 text-gray-500 font-bold text-xs">{dayjs(intakeTime).format('hh:mm A')}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <Text className="text-xl font-bold text-gray-900 mb-4 px-2">Recent Logs</Text>
                    {logs.length === 0 ? (
                        <View className="bg-white rounded-[32px] p-10 items-center border border-dashed border-gray-200">
                            <Feather name="wind" size={32} color="#E5E7EB" className="mb-4" />
                            <Text className="text-gray-400 font-medium text-center">No logs yet. Stay hydrated!</Text>
                        </View>
                    ) : (
                        logs.slice(0, 10).map((log, index) => (
                            <View key={index} className="bg-white rounded-[24px] p-4 mb-3 flex-row items-center justify-between shadow-sm border border-gray-50">
                                <View className="flex-row items-center">
                                    <View className="w-10 h-10 bg-blue-50 rounded-xl items-center justify-center mr-3">
                                        <Feather name="droplet" size={18} color="#3B82F6" />
                                    </View>
                                    <View>
                                        <Text className="text-gray-900 font-bold text-base">{log.amountMl} ml</Text>
                                        <Text className="text-gray-400 text-xs font-medium">Added via Manual Log</Text>
                                    </View>
                                </View>
                                <View className="bg-blue-50/50 px-3 py-1 rounded-lg">
                                    <Text className="text-blue-500 font-bold text-[10px]">
                                        {dayjs(log.dateAndTime).format('hh:mm A')}
                                    </Text>
                                </View>
                            </View>
                        ))
                    )}
                </View>

                {showDatePicker && (
                    <DateTimePicker
                        value={intakeTime}
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={(event, date) => {
                            setShowDatePicker(false);
                            if (date) {
                                setIntakeTime(date);
                            }
                        }}
                    />
                )}

                {showTimePicker && (
                    <DateTimePicker
                        value={intakeTime}
                        mode="time"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={(event, date) => {
                            setShowTimePicker(false);
                            if (date) {
                                setIntakeTime(date);
                            }
                        }}
                    />
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
