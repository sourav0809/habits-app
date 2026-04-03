import React, { useEffect, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, Dimensions } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchFoodLogs } from '@/store/slices/foodSlice';
import { fetchWaterLogs } from '@/store/slices/waterSlice';
import { fetchGoals } from '@/store/slices/goalSlice';
import Feather from 'react-native-vector-icons/Feather';
import dayjs from 'dayjs';
import { useNavigation } from '@react-navigation/native';
import { MainTabNavigationProp } from '@/types/navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

export default function HomeScreen() {
    const dispatch = useAppDispatch();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<MainTabNavigationProp>();
    const { totalCaloriesToday, logs: foodLogs } = useAppSelector(state => state.food);
    const { totalToday: waterToday, logs: waterLogs } = useAppSelector(state => state.water);
    const { currentGoal } = useAppSelector(state => state.goals);
    const { user } = useAppSelector(state => state.auth);

    const refreshData = useCallback(() => {
        const start = dayjs().subtract(6, 'days').startOf('day').toISOString();
        const end = dayjs().endOf('day').toISOString();
        dispatch(fetchGoals());
        dispatch(fetchFoodLogs({ start_date: start, end_date: end }));
        dispatch(fetchWaterLogs({ start_date: start, end_date: end }));
    }, [dispatch]);

    useEffect(() => {
        refreshData();
    }, [refreshData]);

    const getGreeting = () => {
        const hour = dayjs().hour();
        if (hour < 12) {
            return 'Good morning';
        }
        if (hour < 17) {
            return 'Good afternoon';
        }
        return 'Good evening';
    };

    const calorieGoal = currentGoal?.targetCalories || 2000;
    const waterGoal = currentGoal?.targetWaterMl || 2500;
    const calorieProgress = Math.min((totalCaloriesToday / calorieGoal) * 100, 100);
    const waterProgress = Math.min((waterToday / waterGoal) * 100, 100);

    // Prepare Chart Data (Last 7 Days)
    const chartData = useMemo(() => {
        const labels = [];
        const calorieData = [];
        const waterData = [];

        for (let i = 6; i >= 0; i--) {
            const date = dayjs().subtract(i, 'days');
            labels.push(date.format('ddd'));

            const dailyCals = foodLogs
                .filter(log => dayjs(log.dateAndTime).isSame(date, 'day'))
                .reduce((sum, log) => sum + log.totalCalories, 0);
            calorieData.push(dailyCals);

            const dailyWater = waterLogs
                .filter(log => dayjs(log.dateAndTime).isSame(date, 'day'))
                .reduce((sum, log) => sum + log.amountMl, 0);
            waterData.push(dailyWater);
        }

        return { labels, calorieData, waterData };
    }, [foodLogs, waterLogs]);

    return (
        <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
            <ScrollView
                className="flex-1 bg-gray-50/50"
                contentContainerStyle={{ paddingBottom: 40 }}
                refreshControl={
                    <RefreshControl refreshing={false} onRefresh={refreshData} tintColor="#10B981" />
                }
            >
                {/* Header */}
                <View className="px-6 pt-2 pb-8 bg-white rounded-b-[40px] shadow-sm shadow-emerald-100 flex-row justify-between items-center">
                    <View>
                        <Text className="text-gray-400 font-medium mb-1">{getGreeting()},</Text>
                        <Text className="text-3xl font-bold text-gray-900">{user?.name?.split(' ')[0] || 'Member'}</Text>
                    </View>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('Profile')}
                        className="w-12 h-12 bg-emerald-100 rounded-2xl items-center justify-center shadow-md shadow-emerald-200"
                    >
                        <Text className="text-emerald-600 font-bold text-lg">
                            {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Quick Actions Shortcuts */}
                <View className="px-6 -mt-6 mb-8 flex-row justify-between">
                    <TouchableOpacity
                        onPress={() => navigation.navigate('Food')}
                        className="bg-white rounded-3xl p-4 flex-1 mr-2 shadow-sm shadow-emerald-50 border border-emerald-50 flex-row items-center"
                    >
                        <View className="w-10 h-10 bg-emerald-50 rounded-xl items-center justify-center mr-3">
                            <Feather name="plus" size={20} color="#10B981" />
                        </View>
                        <Text className="text-gray-900 font-bold">Add Food</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('Water')}
                        className="bg-white rounded-3xl p-4 flex-1 ml-2 shadow-sm shadow-blue-50 border border-blue-50 flex-row items-center"
                    >
                        <View className="w-10 h-10 bg-blue-50 rounded-xl items-center justify-center mr-3">
                            <Feather name="plus" size={20} color="#3B82F6" />
                        </View>
                        <Text className="text-gray-900 font-bold">Add Water</Text>
                    </TouchableOpacity>
                </View>

                {/* Stats Cards */}
                <View className="px-6 mb-8">
                    <View className="bg-white rounded-3xl p-6 mb-4 shadow-sm shadow-gray-100 border border-gray-50">
                        <View className="flex-row justify-between items-center mb-4">
                            <View className="flex-row items-center">
                                <View className="w-10 h-10 bg-emerald-50 rounded-xl items-center justify-center mr-3">
                                    <Feather name="activity" size={20} color="#10B981" />
                                </View>
                                <Text className="text-gray-900 font-bold text-lg">Calories</Text>
                            </View>
                            <Text className="text-gray-500 font-bold">{Math.round(calorieProgress)}%</Text>
                        </View>
                        <View className="h-3 bg-gray-100 rounded-full overflow-hidden mb-4">
                            <View className="h-full bg-emerald-500 rounded-full" style={{ width: `${calorieProgress}%` }} />
                        </View>
                        <View className="flex-row justify-between">
                            <View>
                                <Text className="text-gray-400 text-xs font-bold uppercase mb-1">Current</Text>
                                <Text className="text-gray-900 font-bold text-xl">{Math.round(totalCaloriesToday)} kcal</Text>
                            </View>
                            <View className="items-end">
                                <Text className="text-gray-400 text-xs font-bold uppercase mb-1">Daily Goal</Text>
                                <Text className="text-gray-700 font-bold text-lg">{calorieGoal} kcal</Text>
                            </View>
                        </View>
                    </View>

                    <View className="bg-white rounded-3xl p-6 mb-4 shadow-sm shadow-gray-100 border border-gray-50">
                        <View className="flex-row justify-between items-center mb-4">
                            <View className="flex-row items-center">
                                <View className="w-10 h-10 bg-blue-50 rounded-xl items-center justify-center mr-3">
                                    <Feather name="droplet" size={20} color="#3B82F6" />
                                </View>
                                <Text className="text-gray-900 font-bold text-lg">Water</Text>
                            </View>
                            <Text className="text-gray-500 font-bold">{Math.round(waterProgress)}%</Text>
                        </View>
                        <View className="h-3 bg-gray-100 rounded-full overflow-hidden mb-4">
                            <View className="h-full bg-blue-500 rounded-full" style={{ width: `${waterProgress}%` }} />
                        </View>
                        <View className="flex-row justify-between">
                            <View>
                                <Text className="text-gray-400 text-xs font-bold uppercase mb-1">Current</Text>
                                <Text className="text-gray-900 font-bold text-xl">{waterToday} ml</Text>
                            </View>
                            <View className="items-end">
                                <Text className="text-gray-400 text-xs font-bold uppercase mb-1">Daily Goal</Text>
                                <Text className="text-gray-700 font-bold text-lg">{waterGoal} ml</Text>
                            </View>
                        </View>
                    </View>

                    {/* Weekly Performance Charts */}
                    <View className="bg-white rounded-3xl p-6 mb-4 shadow-sm shadow-gray-100 border border-gray-50 overflow-hidden">
                        <Text className="text-gray-900 font-bold text-lg mb-6">Weekly Calories</Text>
                        <BarChart
                            data={{
                                labels: chartData.labels,
                                datasets: [{ data: chartData.calorieData }],
                            }}
                            width={screenWidth - 80}
                            height={180}
                            yAxisLabel=""
                            yAxisSuffix=""
                            chartConfig={{
                                backgroundColor: '#fff',
                                backgroundGradientFrom: '#fff',
                                backgroundGradientTo: '#fff',
                                decimalPlaces: 0,
                                color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
                                labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
                                style: { borderRadius: 16 },
                                propsForDots: { r: '6', strokeWidth: '2', stroke: '#ffa726' },
                                fillShadowGradient: '#10B981',
                                fillShadowGradientOpacity: 0.8,
                            }}
                            verticalLabelRotation={0}
                            style={{ marginVertical: 8, borderRadius: 16, marginLeft: -16 }}
                            showValuesOnTopOfBars
                            fromZero
                        />
                    </View>

                    <View className="bg-white rounded-3xl p-6 mb-4 shadow-sm shadow-gray-100 border border-gray-50 overflow-hidden">
                        <Text className="text-gray-900 font-bold text-lg mb-6">Weekly Water (ml)</Text>
                        <BarChart
                            data={{
                                labels: chartData.labels,
                                datasets: [{ data: chartData.waterData }],
                            }}
                            width={screenWidth - 80}
                            height={180}
                            yAxisLabel=""
                            yAxisSuffix=""
                            chartConfig={{
                                backgroundColor: '#fff',
                                backgroundGradientFrom: '#fff',
                                backgroundGradientTo: '#fff',
                                decimalPlaces: 0,
                                color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                                labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
                                style: { borderRadius: 16 },
                                fillShadowGradient: '#3B82F6',
                                fillShadowGradientOpacity: 0.8,
                            }}
                            verticalLabelRotation={0}
                            style={{ marginVertical: 8, borderRadius: 16, marginLeft: -16 }}
                            showValuesOnTopOfBars
                            fromZero
                        />
                    </View>
                </View>

                {/* Expert Tip */}
                <View className="mx-6 bg-emerald-500 rounded-[32px] p-6 flex-row items-center shadow-lg shadow-emerald-200">
                    <View className="flex-1">
                        <Text className="text-emerald-100 font-bold mb-1 uppercase tracking-widest text-[10px]">Expert Insight</Text>
                        <Text className="text-white font-bold text-lg leading-6 italic">"Quality nutrition is a habit, not a destination."</Text>
                    </View>
                    <View className="bg-emerald-400/30 w-12 h-12 rounded-2xl items-center justify-center ml-4">
                        <Feather name="award" size={24} color="#fff" />
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}
