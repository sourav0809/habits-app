import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';

interface HeaderProps {
    title: string;
    onBack?: () => void;
}

export default function Header({ title, onBack }: HeaderProps) {
    return (
        <View className="flex-row items-center px-6 py-4 bg-white border-b border-gray-50">
            {onBack && (
                <TouchableOpacity
                    onPress={onBack}
                    className="flex-row justify-center items-center w-10 h-10 rounded-full bg-emerald-50 mr-4 border border-emerald-100 shadow-sm shadow-emerald-100"
                >
                    <Feather name="arrow-left" size={20} color="#10b981" />
                </TouchableOpacity>
            )}
            <Text className="text-2xl font-extrabold text-gray-900 tracking-tight">{title}</Text>
        </View>
    );
}
