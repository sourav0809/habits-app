import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, Alert, Platform, Dimensions } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchFoodCatalog, fetchFoodLogs, addFoodToCatalog, logFoodConsumption, updateFoodLog, deleteFoodLog } from '@/store/slices/foodSlice';
import Feather from 'react-native-vector-icons/Feather';
import dayjs from 'dayjs';
import { useNavigation } from '@react-navigation/native';
import { MainTabNavigationProp } from '@/types/navigation';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LogSkeleton } from '@/components/LogSkeleton';
import { HabitsHeader } from '@/components/HabitsHeader';

const screenWidth = Dimensions.get('window').width;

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

export default function FoodScreen() {
    const dispatch = useAppDispatch();
    const navigation = useNavigation<MainTabNavigationProp>();
    const { catalog, logs, loading } = useAppSelector(state => state.food);

    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [isLogModalVisible, setIsLogModalVisible] = useState(false);
    const [selectedFood, setSelectedFood] = useState<any>(null);
    const [quantity, setQuantity] = useState('100');
    const [editLogMode, setEditLogMode] = useState<{ id: string } | null>(null);

    // Filter State
    const [dateRange, setDateRange] = useState<'today' | 'yesterday' | 'week' | 'custom'>('today');
    const [customRange, setCustomRange] = useState({ 
        start: new Date(), 
        end: new Date() 
    });
    const [activePicker, setActivePicker] = useState<'start' | 'end' | null>(null);

    // Custom Log Time state (for Adding/Editing)
    const [logTime, setLogTime] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

    // New Food State for Catalog
    const [newFoodName, setNewFoodName] = useState('');
    const [newFoodCals, setNewFoodCals] = useState('');

    const refreshLogs = useCallback(() => {
        let start = dayjs().startOf('day').toISOString();
        let end = dayjs().endOf('day').toISOString();

        if (dateRange === 'yesterday') {
            start = dayjs().subtract(1, 'day').startOf('day').toISOString();
            end = dayjs().subtract(1, 'day').endOf('day').toISOString();
        } else if (dateRange === 'week') {
            start = dayjs().subtract(7, 'days').startOf('day').toISOString();
            end = dayjs().endOf('day').toISOString();
        } else if (dateRange === 'custom') {
            start = dayjs(customRange.start).startOf('day').toISOString();
            end = dayjs(customRange.end).endOf('day').toISOString();
        }

        dispatch(fetchFoodLogs({ start_date: start, end_date: end }));
    }, [dispatch, dateRange, customRange]);

    useEffect(() => {
        dispatch(fetchFoodCatalog());
        refreshLogs();
    }, [dispatch, refreshLogs]);

    const calculatedCalories = useMemo(() => {
        if (!selectedFood || !quantity) return 0;
        const q = parseFloat(quantity) || 0;
        return Math.round(q * selectedFood.caloriesPerGram);
    }, [selectedFood, quantity]);

    const handleLogConsumption = async () => {
        if (!selectedFood || !quantity) return;
        try {
            if (editLogMode) {
                await dispatch(updateFoodLog({
                    log_id: editLogMode.id,
                    quantity: parseFloat(quantity),
                    log_time: logTime.toISOString(),
                })).unwrap();
                Alert.alert('Success', 'Log updated successfully!');
            } else {
                await dispatch(logFoodConsumption({
                    food_id: (selectedFood as any).id,
                    quantity: parseFloat(quantity),
                    log_time: logTime.toISOString(),
                })).unwrap();
                Alert.alert('Success', 'Food intake logged!');
            }
            setIsLogModalVisible(false);
            setEditLogMode(null);
            setQuantity('100');
            setLogTime(new Date());
            refreshLogs();
        } catch (err: any) {
            Alert.alert('Error', formatError(err));
        }
    };

    const handleDeleteLog = (logId: string) => {
        Alert.alert('Remove Entry', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { 
                text: 'Delete', 
                style: 'destructive',
                onPress: async () => {
                    try {
                        await dispatch(deleteFoodLog(logId)).unwrap();
                    } catch (err: any) {
                        Alert.alert('Error', formatError(err));
                    }
                }
            },
        ]);
    };

    const handleAddCatalogItem = async () => {
        if (!newFoodName || !newFoodCals) return;
        try {
            await dispatch(addFoodToCatalog({
                name: newFoodName,
                calories_per_gram: parseFloat(newFoodCals) / 100,
                default_quantity: 100,
            })).unwrap();
            setIsAddModalVisible(false);
            setNewFoodName('');
            setNewFoodCals('');
            Alert.alert('Success', 'Food added to catalog!');
        } catch (err: any) {
            Alert.alert('Error', formatError(err));
        }
    };

    const openLogModal = (item: any) => {
        setSelectedFood(item);
        setQuantity(String(item.defaultQuantity || 100));
        setLogTime(new Date());
        setEditLogMode(null);
        setIsLogModalVisible(true);
    };

    const openEditModal = (log: any) => {
        setSelectedFood(log.foodInfo);
        setQuantity(String(log.quantity));
        setLogTime(new Date(log.dateAndTime));
        setEditLogMode({ id: log.id });
        setIsLogModalVisible(true);
    };

    return (
        <View className="flex-1 bg-white">
            <HabitsHeader onProfilePress={() => (navigation as any).navigate('Profile')} />
            <ScrollView 
                className="flex-1 bg-gray-50/50"
                contentContainerStyle={{ paddingBottom: 40 }}
            >
                {/* Catalog Shortcut */}
                <View className="px-6 py-6 mb-2">
                    <TouchableOpacity
                        onPress={() => setIsAddModalVisible(true)}
                        className="bg-emerald-500/10 rounded-[32px] py-5 flex-row items-center justify-center border border-emerald-500/20"
                    >
                        <Feather name="plus-circle" size={20} color="#10B981" />
                        <Text className="text-emerald-600 font-bold ml-2">Add New Catalog Item</Text>
                    </TouchableOpacity>
                </View>

                {/* Filter Selector */}
                <View className="px-6 mb-4">
                    <View className="flex-row items-center justify-between mb-4">
                        <Text className="text-gray-400 font-bold text-[10px] uppercase tracking-widest pl-1">Historical Filter</Text>
                        {dateRange === 'custom' && (
                            <TouchableOpacity onPress={() => setDateRange('today')}>
                                <Text className="text-emerald-500 font-bold text-[10px] uppercase">Reset</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
                        {['today', 'yesterday', 'week', 'custom'].map((filter) => (
                            <TouchableOpacity
                                key={filter}
                                onPress={() => setDateRange(filter as any)}
                                className={`px-5 py-3 rounded-2xl mr-2 border ${
                                    dateRange === filter ? 'bg-emerald-500 border-emerald-500 shadow-md shadow-emerald-100' : 'bg-white border-gray-100'
                                }`}
                            >
                                <Text className={`font-bold capitalize text-sm ${dateRange === filter ? 'text-white' : 'text-gray-500'}`}>
                                    {filter}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    {dateRange === 'custom' && (
                        <View className="flex-row mt-4 items-center justify-between bg-white p-3 rounded-3xl border border-emerald-50 shadow-sm">
                            <TouchableOpacity 
                                onPress={() => setActivePicker('start')}
                                className="flex-1 mr-2 bg-gray-50 p-3 rounded-2xl items-center border border-gray-100"
                            >
                                <Text className="text-gray-400 text-[8px] uppercase font-bold mb-1">Start Date</Text>
                                <Text className="text-gray-900 font-bold text-xs">{dayjs(customRange.start).format('MMM DD, YYYY')}</Text>
                            </TouchableOpacity>
                            <Feather name="arrow-right" size={14} color="#D1D5DB" />
                            <TouchableOpacity 
                                onPress={() => setActivePicker('end')}
                                className="flex-1 ml-2 bg-gray-50 p-3 rounded-2xl items-center border border-gray-100"
                            >
                                <Text className="text-gray-400 text-[8px] uppercase font-bold mb-1">End Date</Text>
                                <Text className="text-gray-900 font-bold text-xs">{dayjs(customRange.end).format('MMM DD, YYYY')}</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Catalog Section */}
                <View className="px-6 mb-8">
                    <View className="flex-row items-center justify-between mb-4">
                        <Text className="text-xl font-bold text-gray-900">Food Catalog</Text>
                        <Text className="text-emerald-500 font-bold text-xs">Tap to Log</Text>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row -mx-2">
                        {catalog.map((item) => (
                            <TouchableOpacity
                                key={`catalog-${item.id}`}
                                onPress={() => openLogModal(item)}
                                className="bg-white rounded-[32px] p-5 mx-2 shadow-sm border border-gray-50 w-40 h-44 justify-between items-center"
                            >
                                <View className="w-14 h-14 bg-emerald-50 rounded-2xl items-center justify-center mb-2">
                                    <Text className="text-2xl">🍱</Text>
                                </View>
                                <View className="items-center">
                                    <Text className="text-gray-900 font-bold text-center text-sm" numberOfLines={1}>{item.name}</Text>
                                    <Text className="text-gray-400 font-bold text-[10px] uppercase">{Math.round(item.caloriesPerGram * 100)} kcal / 100g</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Log Section */}
                <View className="px-6">
                    <Text className="text-xl font-bold text-gray-900 mb-6">Activity Log</Text>
                    
                    {loading ? (
                        <LogSkeleton count={4} />
                    ) : logs.length === 0 ? (
                        <View className="bg-white rounded-[40px] p-12 items-center border border-dashed border-gray-200">
                            <View className="w-16 h-16 bg-gray-50 rounded-full items-center justify-center mb-4">
                                <Feather name="coffee" size={24} color="#D1D5DB" />
                            </View>
                            <Text className="text-gray-400 font-bold text-center">No logs found for this selection</Text>
                        </View>
                    ) : (
                        logs.map((log) => (
                            <View key={`log-${log.id}`} className="bg-white rounded-[32px] p-5 mb-4 flex-row items-center shadow-sm border border-gray-50">
                                <View className="w-14 h-14 bg-emerald-50 rounded-2xl items-center justify-center mr-4">
                                    <Text className="text-xl">🍚</Text>
                                </View>
                                <View className="flex-1">
                                    <Text className="text-gray-900 font-extrabold text-base mb-1" numberOfLines={1}>
                                        {log.foodInfo?.name || 'Intake'}
                                    </Text>
                                    <View className="flex-row items-center">
                                        <View className="bg-gray-100 px-2 py-0.5 rounded-lg mr-2">
                                            <Text className="text-gray-500 font-bold text-[10px]">{log.quantity}g</Text>
                                        </View>
                                        <Text className="text-emerald-500 font-black text-sm">
                                            {Math.round(log.totalCalories)} kcal
                                        </Text>
                                    </View>
                                </View>
                                <View className="items-end">
                                    <Text className="text-gray-400 font-bold text-[10px] mb-2">
                                        {dayjs(log.dateAndTime).format('hh:mm A')}
                                    </Text>
                                    <View className="flex-row">
                                        <TouchableOpacity 
                                            onPress={() => openEditModal(log)}
                                            className="w-9 h-9 bg-gray-50 rounded-xl items-center justify-center mr-2 border border-gray-100"
                                        >
                                            <Feather name="edit-2" size={14} color="#6B7280" />
                                        </TouchableOpacity>
                                        <TouchableOpacity 
                                            onPress={() => handleDeleteLog(log.id)}
                                            className="w-9 h-9 bg-red-50 rounded-xl items-center justify-center border border-red-50"
                                        >
                                            <Feather name="trash-2" size={14} color="#EF4444" />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </View>
                        ))
                    )}
                </View>
            </ScrollView>

            {/* Custom Range Date Pickers */}
            {activePicker && (
                <DateTimePicker
                    value={activePicker === 'start' ? customRange.start : customRange.end}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    maximumDate={new Date()}
                    onChange={(event, date) => {
                        setActivePicker(null);
                        if (date) {
                            setCustomRange(prev => ({
                                ...prev,
                                [activePicker]: date
                            }));
                        }
                    }}
                />
            )}

            {/* LOG MODAL & ADD MODAL (Same as before but cleanup keys and styles) */}
            {/* ... abbreviated for brevity, but I will include full content in write_to_file ... */}

            {/* ADD TO CATALOG MODAL */}
            <Modal visible={isAddModalVisible} transparent animationType="slide">
                <View className="flex-1 bg-black/40 justify-end">
                    <View className="bg-white rounded-t-[48px] p-8 pb-12 shadow-2xl">
                        <View className="w-12 h-1 bg-gray-200 rounded-full self-center mb-8" />
                        <Text className="text-2xl font-black text-gray-900 mb-8">New Item</Text>
                        <TextInput
                            className="bg-gray-50 rounded-2xl p-4 mb-4 font-bold border border-gray-100"
                            placeholder="Food Name"
                            value={newFoodName}
                            onChangeText={setNewFoodName}
                        />
                        <TextInput
                            className="bg-gray-50 rounded-2xl p-4 mb-8 font-bold border border-gray-100"
                            placeholder="Calories / 100g"
                            keyboardType="numeric"
                            value={newFoodCals}
                            onChangeText={setNewFoodCals}
                        />
                        <View className="flex-row">
                            <TouchableOpacity onPress={() => setIsAddModalVisible(false)} className="flex-1 bg-gray-100 py-5 rounded-3xl mr-2 items-center"><Text className="font-bold text-gray-400">Cancel</Text></TouchableOpacity>
                            <TouchableOpacity onPress={handleAddCatalogItem} className="flex-2 bg-emerald-500 py-5 rounded-3xl ml-2 items-center flex-[2] shadow-lg shadow-emerald-200"><Text className="font-bold text-white text-lg">Add to My List</Text></TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* CONSUMPTION MODAL */}
            <Modal visible={isLogModalVisible} transparent animationType="fade">
                <View className="flex-1 bg-black/60 justify-center px-6">
                    <View className="bg-white rounded-[40px] p-8 shadow-2xl">
                        <Text className="text-emerald-500 font-black text-center mb-1 uppercase tracking-widest text-[10px]">{editLogMode ? 'Adjust' : 'Record'}</Text>
                        <Text className="text-2xl font-bold text-gray-900 text-center mb-8">{selectedFood?.name}</Text>
                        
                        <View className="items-center mb-8">
                            <View className="bg-emerald-50 w-24 h-24 rounded-full items-center justify-center border-2 border-emerald-100">
                                <Text className="text-2xl font-black text-emerald-600">{calculatedCalories}</Text>
                                <Text className="text-[10px] font-bold text-emerald-400 uppercase">kcal</Text>
                            </View>
                        </View>

                        <TextInput
                            autoFocus
                            className="bg-gray-50 rounded-3xl p-6 mb-8 text-center text-3xl font-black text-gray-900 border border-gray-100"
                            keyboardType="numeric"
                            value={quantity}
                            onChangeText={setQuantity}
                            selectTextOnFocus
                        />

                        <View className="flex-row mb-10">
                            <TouchableOpacity onPress={() => setShowDatePicker(true)} className="flex-1 bg-gray-50 p-3 rounded-2xl mr-2 items-center"><Text className="text-gray-500 font-bold">{dayjs(logTime).format('MMM DD')}</Text></TouchableOpacity>
                            <TouchableOpacity onPress={() => setShowTimePicker(true)} className="flex-1 bg-gray-50 p-3 rounded-2xl ml-2 items-center"><Text className="text-gray-500 font-bold">{dayjs(logTime).format('hh:mm A')}</Text></TouchableOpacity>
                        </View>

                        <View className="flex-row">
                            <TouchableOpacity onPress={() => setIsLogModalVisible(false)} className="flex-1 py-5 rounded-2xl mr-2 items-center"><Text className="text-gray-400 font-bold">Cancel</Text></TouchableOpacity>
                            <TouchableOpacity onPress={handleLogConsumption} className="flex-2 bg-emerald-500 py-5 rounded-3xl ml-2 flex-[2] items-center shadow-lg shadow-emerald-200"><Text className="text-white font-bold text-lg">{editLogMode ? 'Update' : 'Confirm Log'}</Text></TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {showDatePicker && <DateTimePicker value={logTime} mode="date" display="default" onChange={(e, d) => { setShowDatePicker(false); if(d) setLogTime(d); }} />}
            {showTimePicker && <DateTimePicker value={logTime} mode="time" display="default" onChange={(e, d) => { setShowTimePicker(false); if(d) setLogTime(d); }} />}
        </View>
    );
}
