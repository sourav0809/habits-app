import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Feather from 'react-native-vector-icons/Feather';
import { MainTabParamList } from '@/types/navigation';
import HomeScreen from '@/screens/Home/HomeScreen';
import FoodScreen from '@/screens/Food/FoodScreen';
import WaterScreen from '@/screens/Water/WaterScreen';
import GoalScreen from '@/screens/Goals/GoalScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, string> = {
    Home: 'home',
    Food: 'pie-chart',
    Water: 'droplet',
    Goals: 'target',
};

const renderTabBarIcon = (route: any) => ({ color, size }: { color: string; size: number }) => (
    <Feather name={TAB_ICONS[route.name as keyof MainTabParamList]} size={size} color={color} />
);

export default function MainTabNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: renderTabBarIcon(route),
                tabBarActiveTintColor: '#10B981', // Emerald-500
                tabBarInactiveTintColor: '#9CA3AF', // Gray-400
                tabBarStyle: {
                    backgroundColor: '#FFFFFF',
                    borderTopWidth: 0,
                    elevation: 10,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: -4 },
                    shadowOpacity: 0.05,
                    shadowRadius: 10,
                    height: 85,
                    paddingBottom: 25,
                    paddingTop: 10,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                },
                headerShown: false,
            })}
        >
            <Tab.Screen name="Home" component={HomeScreen} />
            <Tab.Screen name="Food" component={FoodScreen} />
            <Tab.Screen name="Water" component={WaterScreen} />
            <Tab.Screen name="Goals" component={GoalScreen} />
        </Tab.Navigator>
    );
}
