import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store';
import { logout } from '@/screens/Auth/actions/authActions';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { AppStackNavigationProp } from '@/types/navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ProfileScreen() {
    const dispatch = useAppDispatch();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<AppStackNavigationProp>();
    const { user } = useAppSelector(state => state.auth);
    const { totalToday: waterToday } = useAppSelector(state => state.water);
    const { logs: foodLogs } = useAppSelector(state => state.food);

    const calorieToday = foodLogs.reduce((sum, log) => sum + log.totalCalories, 0);

    return (
        <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
            <View className="px-6 py-4 flex-row items-center border-b border-gray-50 bg-white">
                <TouchableOpacity 
                    onPress={() => {
                        if (navigation.canGoBack()) {
                            navigation.goBack();
                        } else {
                            navigation.navigate('MainTab');
                        }
                    }} 
                    className="p-2 -ml-2 rounded-xl bg-gray-50 items-center justify-center"
                >
                    <Feather name="arrow-left" size={20} color="#111827" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 ml-4">Profile Hub</Text>
            </View>

            <ScrollView className="flex-1 px-6 bg-gray-50/30" contentContainerStyle={{ paddingBottom: 40 }}>
                <View className="items-center py-10">
                    <View className="w-24 h-24 bg-emerald-500 rounded-[32px] items-center justify-center mb-4 shadow-lg shadow-emerald-100">
                        <Text className="text-3xl font-bold text-white">
                            {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </Text>
                        <View className="absolute -bottom-1 -right-1 w-8 h-8 bg-white rounded-full items-center justify-center border-2 border-emerald-500">
                            <Feather name="check" size={14} color="#10B981" />
                        </View>
                    </View>
                    <Text className="text-2xl font-bold text-gray-900">{user?.name || 'User'}</Text>
                    <Text className="text-gray-500 font-medium">{user?.email}</Text>
                </View>

                <View className="flex-row justify-between mb-10">
                    <View className="bg-white rounded-[32px] p-6 flex-1 mr-2 shadow-sm border border-emerald-50 items-center">
                        <View className="w-10 h-10 bg-emerald-50 rounded-2xl items-center justify-center mb-3">
                            <Feather name="activity" size={20} color="#10B981" />
                        </View>
                        <Text className="text-xl font-bold text-gray-900">{Math.round(calorieToday)}</Text>
                        <Text className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">kcal Today</Text>
                    </View>
                    <View className="bg-white rounded-[32px] p-6 flex-1 ml-2 shadow-sm border border-blue-50 items-center">
                        <View className="w-10 h-10 bg-blue-50 rounded-2xl items-center justify-center mb-3">
                            <Feather name="droplet" size={20} color="#3B82F6" />
                        </View>
                        <Text className="text-xl font-bold text-gray-900">{waterToday}ml</Text>
                        <Text className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">Water Today</Text>
                    </View>
                </View>

                <View className="bg-white rounded-[32px] p-2 shadow-sm border border-gray-50">
                    <TouchableOpacity className="flex-row items-center p-4">
                        <View className="w-10 h-10 bg-gray-50 rounded-xl items-center justify-center mr-4">
                            <Feather name="user" size={18} color="#111827" />
                        </View>
                        <Text className="flex-1 text-gray-900 font-bold text-base">Personal Details</Text>
                        <Feather name="chevron-right" size={18} color="#9CA3AF" />
                    </TouchableOpacity>
                    
                    <View className="h-[1px] bg-gray-50 mx-4" />
                    
                    <TouchableOpacity className="flex-row items-center p-4">
                        <View className="w-10 h-10 bg-gray-50 rounded-xl items-center justify-center mr-4">
                            <Feather name="bell" size={18} color="#111827" />
                        </View>
                        <Text className="flex-1 text-gray-900 font-bold text-base">Reminders</Text>
                        <Feather name="chevron-right" size={18} color="#9CA3AF" />
                    </TouchableOpacity>

                    <View className="h-[1px] bg-gray-50 mx-4" />

                    <TouchableOpacity 
                        onPress={() => dispatch(logout())}
                        className="flex-row items-center p-4"
                    >
                        <View className="w-10 h-10 bg-red-50 rounded-xl items-center justify-center mr-4">
                            <Feather name="log-out" size={18} color="#EF4444" />
                        </View>
                        <Text className="flex-1 text-red-500 font-bold text-base">Logout Account</Text>
                        <Feather name="chevron-right" size={18} color="#9CA3AF" />
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}
