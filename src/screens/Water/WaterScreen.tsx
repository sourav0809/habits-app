import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Platform, Alert, Modal, Dimensions } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store';
import { logWater, fetchWaterLogs, updateWaterLog, deleteWaterLog } from '@/store/slices/waterSlice';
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

export default function WaterScreen() {
    const dispatch = useAppDispatch();
    const navigation = useNavigation<MainTabNavigationProp>();
    const { totalToday, logs, loading } = useAppSelector(state => state.water);
    const { currentGoal } = useAppSelector(state => state.goals);

    const [manualAmount, setManualAmount] = useState('');
    const [intakeTime, setIntakeTime] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

    // Filter State
    const [dateRange, setDateRange] = useState<'today' | 'yesterday' | 'week' | 'custom'>('today');
    const [customRange, setCustomRange] = useState({ 
        start: new Date(), 
        end: new Date() 
    });
    const [activePicker, setActivePicker] = useState<'start' | 'end' | null>(null);

    // Edit Mode State
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [editModeLog, setEditModeLog] = useState<{ id: string; amountMl: number; dateAndTime: string } | null>(null);
    const [editAmount, setEditAmount] = useState('');
    const [editTime, setEditTime] = useState(new Date());
    const [showEditDatePicker, setShowEditDatePicker] = useState(false);
    const [showEditTimePicker, setShowEditTimePicker] = useState(false);

    const goal = currentGoal?.targetWaterMl || 2000;
    const progress = Math.min(totalToday / goal, 1);
    const percentage = Math.round(progress * 100);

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

        dispatch(fetchWaterLogs({ start_date: start, end_date: end }));
    }, [dispatch, dateRange, customRange]);

    useEffect(() => {
        refreshLogs();
    }, [refreshLogs]);

    const handleAddWater = async (amount: number, customTime?: Date) => {
        try {
            await dispatch(logWater({
                amount_ml: amount,
                intake_time: (customTime || new Date()).toISOString(),
            })).unwrap();
            Alert.alert('Hydrated!', `Added ${amount}ml of water.`);
            setManualAmount('');
            refreshLogs();
        } catch (err: any) {
            Alert.alert('Error', formatError(err));
        }
    };

    const handleManualSubmit = () => {
        const amount = parseInt(manualAmount, 10);
        if (isNaN(amount) || amount <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid amount in ml.');
            return;
        }
        handleAddWater(amount, intakeTime);
    };

    const handleUpdateWater = async () => {
        if (!editModeLog) return;
        const amount = parseInt(editAmount, 10);
        if (isNaN(amount) || amount <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid amount in ml.');
            return;
        }

        try {
            await dispatch(updateWaterLog({
                log_id: editModeLog.id,
                amount_ml: amount,
                intake_time: editTime.toISOString(),
            })).unwrap();
            setIsEditModalVisible(false);
            setEditModeLog(null);
            Alert.alert('Success', 'Water entry updated!');
            refreshLogs();
        } catch (err: any) {
            Alert.alert('Error', formatError(err));
        }
    };

    const handleDeleteWater = (logId: string) => {
        Alert.alert('Remove Entry', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            { 
                text: 'Delete', 
                style: 'destructive',
                onPress: async () => {
                    try {
                        await dispatch(deleteWaterLog(logId)).unwrap();
                        refreshLogs();
                    } catch (err: any) {
                        Alert.alert('Error', formatError(err));
                    }
                }
            }
        ]);
    };

    const openEditModal = (log: any) => {
        setEditModeLog(log);
        setEditAmount(String(log.amountMl));
        setEditTime(new Date(log.dateAndTime));
        setIsEditModalVisible(true);
    };

    return (
        <View className="flex-1 bg-white">
            <HabitsHeader onProfilePress={() => (navigation as any).navigate('Profile')} />
            <ScrollView 
                className="flex-1 bg-gray-50/50"
                contentContainerStyle={{ paddingBottom: 40 }}
            >
                {/* Main Visual */}
                <View className="px-6 py-10 bg-white rounded-b-[40px] shadow-sm shadow-blue-50 mb-8 items-center border-b border-blue-50">
                    <View className="w-60 h-60 rounded-full border-[10px] border-blue-50 items-center justify-center relative overflow-hidden bg-white shadow-xl shadow-blue-100">
                        <View className="absolute bottom-0 left-0 right-0 bg-blue-500/20" style={{ height: `${percentage}%` }} />
                        <View className="items-center z-10">
                            <View className="bg-blue-50 w-16 h-16 rounded-[28px] items-center justify-center mb-4 shadow-sm border border-blue-100">
                                <Feather name="droplet" size={32} color="#3B82F6" />
                            </View>
                            <Text className="text-4xl font-black text-gray-900 mb-1">{totalToday}</Text>
                            <Text className="text-blue-600 font-black tracking-widest uppercase text-[10px]">{percentage}% OF {goal} ML</Text>
                        </View>
                    </View>
                </View>

                {/* Filter Selector */}
                <View className="px-6 mb-6">
                    <View className="flex-row items-center justify-between mb-4">
                        <Text className="text-gray-400 font-bold text-[10px] uppercase tracking-widest pl-1">Historical Filter</Text>
                        {dateRange === 'custom' && (
                            <TouchableOpacity onPress={() => setDateRange('today')}>
                                <Text className="text-blue-500 font-bold text-[10px] uppercase">Reset</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
                        {['today', 'yesterday', 'week', 'custom'].map((filter) => (
                            <TouchableOpacity
                                key={filter}
                                onPress={() => setDateRange(filter as any)}
                                className={`px-5 py-3 rounded-2xl mr-2 border ${
                                    dateRange === filter ? 'bg-blue-500 border-blue-500 shadow-md shadow-blue-100' : 'bg-white border-gray-100'
                                }`}
                            >
                                <Text className={`font-bold capitalize text-sm ${dateRange === filter ? 'text-white' : 'text-gray-500'}`}>
                                    {filter}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    {dateRange === 'custom' && (
                        <View className="flex-row mt-4 items-center justify-between bg-white p-3 rounded-3xl border border-blue-50 shadow-sm">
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

                {/* Logging Section */}
                <View className="px-6">
                    <View className="bg-white rounded-[40px] p-8 mb-8 shadow-sm border border-gray-50">
                        <View className="flex-row justify-between mb-8">
                            {[250, 500, 750].map((amount) => (
                                <TouchableOpacity
                                    key={amount}
                                    onPress={() => handleAddWater(amount)}
                                    className="bg-blue-50/30 rounded-3xl p-5 items-center flex-1 mx-1.5 border border-blue-50"
                                >
                                    <Text className="text-blue-600 font-black text-xl">{amount}</Text>
                                    <Text className="text-blue-400 text-[8px] font-bold uppercase">ml</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        
                        <View className="flex-row items-center bg-gray-50 rounded-[32px] p-2 mb-8 border border-gray-100">
                            <TextInput
                                className="flex-1 p-5 text-gray-900 font-black text-2xl"
                                placeholder="0 ml"
                                placeholderTextColor="#9CA3AF"
                                keyboardType="numeric"
                                value={manualAmount}
                                onChangeText={setManualAmount}
                            />
                            <TouchableOpacity
                                onPress={handleManualSubmit}
                                className="bg-blue-500 rounded-[24px] px-8 py-5 shadow-lg shadow-blue-200"
                            >
                                <Text className="text-white font-black">Log</Text>
                            </TouchableOpacity>
                        </View>

                        <View className="flex-row items-center justify-between px-3">
                            <TouchableOpacity onPress={() => setShowDatePicker(true)} className="bg-gray-100 px-5 py-3 rounded-2xl"><Text className="text-gray-700 font-bold text-xs">{dayjs(intakeTime).format('MMM DD')}</Text></TouchableOpacity>
                            <TouchableOpacity onPress={() => setShowTimePicker(true)} className="bg-gray-100 px-5 py-3 rounded-2xl"><Text className="text-gray-700 font-bold text-xs">{dayjs(intakeTime).format('hh:mm A')}</Text></TouchableOpacity>
                        </View>
                    </View>

                    <Text className="text-xl font-bold text-gray-900 mb-6 px-2">Daily Hydro History</Text>
                    {loading ? (
                        <LogSkeleton count={4} />
                    ) : logs.length === 0 ? (
                        <View className="bg-white rounded-[40px] p-12 items-center border border-dashed border-gray-200">
                            <View className="w-16 h-16 bg-blue-50 rounded-full items-center justify-center mb-4">
                                <Feather name="sun" size={24} color="#BFDBFE" />
                            </View>
                            <Text className="text-gray-400 font-bold text-center">No water logs for this selection</Text>
                        </View>
                    ) : (
                        logs.map((log) => (
                            <View key={`log-${log.id}`} className="bg-white rounded-[32px] p-5 mb-4 flex-row items-center shadow-sm border border-gray-50">
                                <View className="w-14 h-14 bg-blue-50 rounded-2xl items-center justify-center mr-4">
                                    <Feather name="droplet" size={24} color="#3B82F6" />
                                </View>
                                <View className="flex-1">
                                    <View className="flex-row items-center mb-1">
                                        <Text className="text-gray-900 font-black text-xl">{log.amountMl}</Text>
                                        <Text className="text-gray-400 font-bold text-sm ml-1">ml</Text>
                                    </View>
                                    <Text className="text-gray-400 font-bold text-[10px] bg-gray-50 self-start px-2 py-0.5 rounded-lg border border-gray-100">
                                        {dayjs(log.dateAndTime).format('hh:mm A')}
                                    </Text>
                                </View>
                                <View className="flex-row">
                                    <TouchableOpacity onPress={() => openEditModal(log)} className="w-10 h-10 bg-gray-50 rounded-xl items-center justify-center mr-2 border border-gray-100"><Feather name="edit-2" size={16} color="#6B7280" /></TouchableOpacity>
                                    <TouchableOpacity onPress={() => handleDeleteWater(log.id)} className="w-10 h-10 bg-red-50 rounded-xl items-center justify-center border border-red-50"><Feather name="trash-2" size={16} color="#EF4444" /></TouchableOpacity>
                                </View>
                            </View>
                        ))
                    )}
                </View>
            </ScrollView>

            {/* Custom Range & DateTimePickers */}
            {activePicker && (
                <DateTimePicker
                    value={activePicker === 'start' ? customRange.start : customRange.end}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    maximumDate={new Date()}
                    onChange={(e, d) => { setActivePicker(null); if(d) setCustomRange(prev => ({...prev, [activePicker]: d})); }}
                />
            )}
            {showDatePicker && <DateTimePicker value={intakeTime} mode="date" onChange={(e, d) => { setShowDatePicker(false); if(d) setIntakeTime(d); }} />}
            {showTimePicker && <DateTimePicker value={intakeTime} mode="time" onChange={(e, d) => { setShowTimePicker(false); if(d) setIntakeTime(d); }} />}

            {/* EDIT LOG MODAL */}
            <Modal visible={isEditModalVisible} transparent animationType="fade">
                <View className="flex-1 bg-black/60 justify-center px-6">
                    <View className="bg-white rounded-[40px] p-8 shadow-2xl">
                        <Text className="text-blue-500 font-black text-center mb-1 uppercase tracking-widest text-[10px]">Update Entry</Text>
                        <Text className="text-2xl font-bold text-gray-900 text-center mb-8">Edit Intake</Text>
                        
                        <TextInput
                            autoFocus
                            className="bg-gray-50 rounded-3xl p-6 text-center text-4xl font-black text-gray-900 mb-8 border border-gray-100"
                            keyboardType="numeric"
                            value={editAmount}
                            onChangeText={setEditAmount}
                            selectTextOnFocus
                        />

                        <View className="flex-row mb-10">
                            <TouchableOpacity onPress={() => setShowEditDatePicker(true)} className="flex-1 bg-gray-100 py-3 rounded-2xl mr-2 items-center"><Text className="font-bold text-gray-600">{dayjs(editTime).format('MMM DD')}</Text></TouchableOpacity>
                            <TouchableOpacity onPress={() => setShowEditTimePicker(true)} className="flex-1 bg-gray-100 py-3 rounded-2xl ml-2 items-center"><Text className="font-bold text-gray-600">{dayjs(editTime).format('hh:mm A')}</Text></TouchableOpacity>
                        </View>

                        <View className="flex-row">
                            <TouchableOpacity onPress={() => setIsEditModalVisible(false)} className="flex-1 py-5 rounded-2xl mr-2 items-center"><Text className="font-bold text-gray-400">Cancel</Text></TouchableOpacity>
                            <TouchableOpacity onPress={handleUpdateWater} className="flex-[2] bg-blue-500 py-5 rounded-3xl ml-2 items-center shadow-lg shadow-blue-200"><Text className="font-bold text-white text-lg">Save Changes</Text></TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {showEditDatePicker && <DateTimePicker value={editTime} mode="date" onChange={(e, d) => { setShowEditDatePicker(false); if(d) setEditTime(d); }} />}
            {showEditTimePicker && <DateTimePicker value={editTime} mode="time" onChange={(e, d) => { setShowEditTimePicker(false); if(d) setEditTime(d); }} />}
        </View>
    );
}
