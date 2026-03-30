import React from 'react';
import { View, Text, StatusBar } from 'react-native';
import { useAppDispatch } from '@/store';
import { logout } from '@/screens/Auth/actions/authActions';
import Button from '@/components/Button';

export default function HomeScreen() {
    const dispatch = useAppDispatch();

    return (
        <View className="flex-1 bg-gray-50 p-6">
            <StatusBar barStyle="dark-content" />
            <View className="bg-white rounded-2xl p-6 shadow-sm shadow-gray-200 mt-2">
                <View className="flex-row items-center mb-4">
                    <View className="w-12 h-12 bg-indigo-100 rounded-xl items-center justify-center mr-4">
                        <Text className="text-indigo-600 text-xl font-bold">🎯</Text>
                    </View>
                    <View>
                        <Text className="text-xl font-bold text-gray-900">Your Habits</Text>
                        <Text className="text-sm text-gray-500 font-medium">0 active today</Text>
                    </View>
                </View>

                <View className="bg-gray-50 rounded-xl p-8 items-center border border-dashed border-gray-300 my-4">
                    <Text className="text-4xl mb-4">✨</Text>
                    <Text className="text-lg font-bold text-gray-800 mb-1">No habits yet</Text>
                    <Text className="text-sm text-gray-500 font-medium text-center">Start building better routines by adding your first habit.</Text>
                </View>

                <Button 
                    title="+ Add New Habit" 
                    onPress={() => {}} 
                    rounded="xl" 
                    className="bg-indigo-600 py-3 mt-2 shadow-md shadow-indigo-200"
                />
            </View>

            <View className="flex-1" />

            <View className="mb-4 text-center items-center">
                <Button 
                    title="Sign Out" 
                    onPress={() => dispatch(logout())} 
                    rounded="xl" 
                    className="bg-red-50 py-3 w-40 self-center"
                />
            </View>
        </View>
    );
}
