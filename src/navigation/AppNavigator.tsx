import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { HomeStackParamList } from '@/types/navigation';
import HomeStackNavigator from './HomeStackNavigator';

const Tab = createBottomTabNavigator<HomeStackParamList>();

const ICONS_MAP: Record<string, string> = {
    Home: 'check-circle',
};

function renderTabBarIcon(routeName: string, color: string, size: number) {
    const iconName = ICONS_MAP[routeName] ?? 'help-outline';
    return <MaterialIcons name={iconName} size={size} color={color} />;
}

export default function AppNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ color, size }) => renderTabBarIcon(route.name, color, size),
                tabBarActiveTintColor: '#4F46E5', // Indigo-600
                tabBarInactiveTintColor: 'gray',
                tabBarStyle: { paddingBottom: 5, paddingTop: 5, height: 60 },
            })}
        >
            <Tab.Screen name="Home" options={{ headerShown: false, tabBarLabel: 'Habits' }} component={HomeStackNavigator} />
        </Tab.Navigator>
    );
}
