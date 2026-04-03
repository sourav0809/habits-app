import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, Alert, SafeAreaView, Platform } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchFoodCatalog, fetchFoodLogs, addFoodToCatalog, logFoodConsumption } from '@/store/slices/foodSlice';
import Feather from 'react-native-vector-icons/Feather';
import dayjs from 'dayjs';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function FoodScreen() {
    const dispatch = useAppDispatch();
    const { catalog, logs } = useAppSelector(state => state.food);

    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [isLogModalVisible, setIsLogModalVisible] = useState(false);
    const [selectedFood, setSelectedFood] = useState<any>(null);
    const [quantity, setQuantity] = useState('100');

    // Custom Log Time state
    const [logTime, setLogTime] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

    // New Food State for Catalog
    const [newFoodName, setNewFoodName] = useState('');
    const [newFoodCals, setNewFoodCals] = useState('');

    const refreshLogs = useCallback(() => {
        const start = dayjs().startOf('day').toISOString();
        const end = dayjs().endOf('day').toISOString();
        dispatch(fetchFoodLogs({ start_date: start, end_date: end }));
    }, [dispatch]);

    useEffect(() => {
        dispatch(fetchFoodCatalog());
        refreshLogs();
    }, [dispatch, refreshLogs]);

    const calculatedCalories = useMemo(() => {
        if (!selectedFood || !quantity) {
            return 0;
        }
        const q = parseFloat(quantity) || 0;
        return Math.round(q * selectedFood.caloriesPerGram);
    }, [selectedFood, quantity]);

    const handleLogConsumption = async () => {
        if (!selectedFood || !quantity) {
            return;
        }
        try {
            await dispatch(logFoodConsumption({
                food_id: (selectedFood as any).id,
                quantity: parseFloat(quantity),
                log_time: logTime.toISOString(),
            })).unwrap();
            setIsLogModalVisible(false);
            setQuantity('100');
            setLogTime(new Date());
            Alert.alert('Success', 'Food intake logged!');
            refreshLogs();
        } catch (err: any) {
            Alert.alert('Error', err || 'Failed to log food');
        }
    };

    const handleAddCatalogItem = async () => {
        if (!newFoodName || !newFoodCals) {
            return;
        }
        try {
            await dispatch(addFoodToCatalog({
                name: newFoodName,
                calories_per_gram: parseFloat(newFoodCals) / 100, // User provides per 100g
                default_quantity: 100,
            })).unwrap();
            setIsAddModalVisible(false);
            setNewFoodName('');
            setNewFoodCals('');
            Alert.alert('Success', 'Food added to catalog!');
        } catch (err: any) {
            Alert.alert('Error', err || 'Failed to add food');
        }
    };

    const openLogModal = (item: any) => {
        setSelectedFood(item);
        setQuantity(String(item.defaultQuantity || 100));
        setLogTime(new Date());
        setIsLogModalVisible(true);
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <ScrollView className="flex-1 bg-gray-50/50 pb-10">
                <View className="px-6 pt-4 pb-8 bg-white rounded-b-[40px] shadow-sm shadow-emerald-100 mb-6">
                    <Text className="text-gray-400 font-medium mb-1">Nutrition Tracker</Text>
                    <Text className="text-3xl font-bold text-gray-900 mb-6">Food Log</Text>

                    <TouchableOpacity
                        onPress={() => setIsAddModalVisible(true)}
                        className="bg-emerald-500 rounded-2xl py-4 flex-row items-center justify-center shadow-lg shadow-emerald-100"
                    >
                        <Feather name="plus-circle" size={20} color="#fff" className="mr-2" />
                        <Text className="text-white font-bold text-base">Add to Catalog</Text>
                    </TouchableOpacity>
                </View>

                {/* Catalog Section */}
                <View className="px-6 mb-8">
                    <View className="flex-row items-center justify-between mb-4">
                        <Text className="text-lg font-bold text-gray-900">Your Catalog</Text>
                        <Text className="text-gray-400 text-xs font-bold uppercase">Quick Add</Text>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row -mx-2">
                        {catalog.length === 0 ? (
                            <View className="bg-white rounded-3xl p-6 mx-2 border border-dashed border-gray-200 w-64 items-center">
                                <Text className="text-gray-400 text-center text-sm">Empty catalog. Add items you eat often!</Text>
                            </View>
                        ) : (
                            catalog.map((item) => (
                                <TouchableOpacity
                                    key={item.id}
                                    onPress={() => openLogModal(item)}
                                    className="bg-white rounded-3xl p-5 mx-2 shadow-sm border border-gray-50 w-40 items-center"
                                >
                                    <View className="w-12 h-12 bg-emerald-50 rounded-2xl items-center justify-center mb-3">
                                        <Text className="text-xl">🍚</Text>
                                    </View>
                                    <Text className="text-gray-900 font-bold text-center mb-1" numberOfLines={1}>{item.name}</Text>
                                    <Text className="text-emerald-500 font-bold text-xs">{Math.round(item.caloriesPerGram * 100)} kcal</Text>
                                </TouchableOpacity>
                            ))
                        )}
                    </ScrollView>
                </View>

                {/* Recent Logs Section */}
                <View className="px-6">
                    <Text className="text-lg font-bold text-gray-900 mb-4">Daily Activity</Text>
                    {logs.length === 0 ? (
                        <View className="bg-white rounded-[32px] p-8 items-center border border-dashed border-gray-200">
                            <Feather name="coffee" size={32} color="#E5E7EB" className="mb-4" />
                            <Text className="text-gray-400 font-medium">No logs for today yet</Text>
                        </View>
                    ) : (
                        logs.map((log) => (
                            <View key={log.id} className="bg-white rounded-[24px] p-4 mb-3 flex-row items-center justify-between shadow-sm border border-gray-50">
                                <View className="flex-row items-center flex-1">
                                    <View className="w-10 h-10 bg-emerald-50 rounded-xl items-center justify-center mr-3">
                                        <Feather name="activity" size={18} color="#10B981" />
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-gray-900 font-bold text-base" numberOfLines={1}>
                                            {log.foodInfo?.name || 'Logged Intake'}
                                        </Text>
                                        <Text className="text-gray-400 text-xs font-medium">
                                            {log.quantity}g • {Math.round(log.totalCalories)} kcal
                                        </Text>
                                    </View>
                                </View>
                                <Text className="text-gray-400 text-xs font-bold bg-gray-50 px-2 py-1 rounded-lg">
                                    {dayjs(log.dateAndTime).format('hh:mm A')}
                                </Text>
                            </View>
                        ))
                    )}
                </View>
            </ScrollView>

            {/* ADD TO CATALOG MODAL */}
            <Modal visible={isAddModalVisible} transparent animationType="slide">
                <View className="flex-1 bg-black/40 justify-end">
                    <View className="bg-white rounded-t-[48px] p-8 pb-12 shadow-2xl">
                        <View className="w-12 h-1 bg-gray-200 rounded-full self-center mb-8" />
                        <Text className="text-2xl font-bold text-gray-900 mb-6">New Catalog Food</Text>

                        <View className="mb-4">
                            <Text className="text-gray-500 font-bold mb-2 ml-1">Food Name</Text>
                            <TextInput
                                className="bg-gray-50 rounded-2xl p-4 border border-gray-100 text-gray-900 font-medium"
                                value={newFoodName}
                                onChangeText={setNewFoodName}
                                placeholder="e.g. Scrambled Eggs"
                            />
                        </View>

                        <View className="mb-8">
                            <Text className="text-gray-500 font-bold mb-2 ml-1">Calories (per 100g)</Text>
                            <TextInput
                                className="bg-gray-50 rounded-2xl p-4 border border-gray-100 text-gray-900 font-medium"
                                keyboardType="numeric"
                                value={newFoodCals}
                                onChangeText={setNewFoodCals}
                                placeholder="e.g. 155"
                            />
                        </View>

                        <View className="flex-row">
                            <TouchableOpacity
                                onPress={() => setIsAddModalVisible(false)}
                                className="bg-gray-100 rounded-2xl py-4 flex-1 items-center mr-2"
                            >
                                <Text className="text-gray-500 font-bold">Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleAddCatalogItem}
                                className="bg-emerald-500 rounded-2xl py-4 flex-1 items-center ml-2"
                            >
                                <Text className="text-white font-bold">Create Item</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* LOG CONSUMPTION MODAL */}
            <Modal visible={isLogModalVisible} transparent animationType="fade">
                <View className="flex-1 bg-black/60 justify-center px-6">
                    <View className="bg-white rounded-[40px] p-8 shadow-2xl">
                        <Text className="text-emerald-500 font-bold text-center mb-1 uppercase tracking-[3px] text-[10px]">Manual Entry</Text>
                        <Text className="text-2xl font-bold text-gray-900 text-center mb-6">{selectedFood?.name}</Text>

                        <View className="items-center mb-8">
                            <View className="bg-emerald-50 w-28 h-28 rounded-[40px] items-center justify-center border-2 border-emerald-100 mb-4 rotate-45">
                                <View className="-rotate-45 items-center">
                                    <Text className="text-3xl font-bold text-emerald-600">{calculatedCalories}</Text>
                                    <Text className="text-emerald-400 font-bold text-[10px] uppercase">kcal</Text>
                                </View>
                            </View>
                        </View>

                        <View className="mb-6">
                            <Text className="text-gray-500 font-bold mb-2 ml-1 text-xs">QUANTITY (GRAMS)</Text>
                            <TextInput
                                autoFocus
                                className="bg-gray-50 rounded-2xl p-4 border border-gray-100 text-gray-900 font-bold text-2xl text-center"
                                keyboardType="numeric"
                                value={quantity}
                                onChangeText={setQuantity}
                                selectTextOnFocus
                            />
                        </View>

                        {/* Date & Time Selectors */}
                        <View className="flex-row mb-8">
                            <TouchableOpacity
                                onPress={() => setShowDatePicker(true)}
                                className="bg-gray-100 rounded-xl p-3 flex-1 mr-2 flex-row items-center justify-center"
                            >
                                <Feather name="calendar" size={14} color="#6B7280" />
                                <Text className="ml-2 text-gray-500 font-bold text-xs">{dayjs(logTime).format('MMM DD')}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setShowTimePicker(true)}
                                className="bg-gray-100 rounded-xl p-3 flex-1 ml-2 flex-row items-center justify-center"
                            >
                                <Feather name="clock" size={14} color="#6B7280" />
                                <Text className="ml-2 text-gray-500 font-bold text-xs">{dayjs(logTime).format('hh:mm A')}</Text>
                            </TouchableOpacity>
                        </View>

                        {showDatePicker && (
                            <DateTimePicker
                                value={logTime}
                                mode="date"
                                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                onChange={(event, date) => {
                                    setShowDatePicker(false);
                                    if (date) {
                                        setLogTime(date);
                                    }
                                }}
                            />
                        )}

                        {showTimePicker && (
                            <DateTimePicker
                                value={logTime}
                                mode="time"
                                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                onChange={(event, date) => {
                                    setShowTimePicker(false);
                                    if (date) {
                                        setLogTime(date);
                                    }
                                }}
                            />
                        )}

                        <View className="flex-row">
                            <TouchableOpacity
                                onPress={() => setIsLogModalVisible(false)}
                                className="bg-gray-50 rounded-2xl py-4 flex-1 items-center mr-2"
                            >
                                <Text className="text-gray-400 font-bold">Discard</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleLogConsumption}
                                className="bg-emerald-500 rounded-2xl py-4 flex-1 items-center ml-2 shadow-lg shadow-emerald-200"
                            >
                                <Text className="text-white font-bold">Log Now</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
