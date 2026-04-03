import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';

export type MainTabParamList = {
    Home: undefined;
    Food: undefined;
    Water: undefined;
    Goals: undefined;
};

export type AppStackParamList = {
    MainTab: undefined;
    Profile: undefined;
};

export type MainTabNavigationProp = CompositeNavigationProp<
    BottomTabNavigationProp<MainTabParamList>,
    NativeStackNavigationProp<AppStackParamList>
>;

export type AppStackNavigationProp = NativeStackNavigationProp<AppStackParamList>;

export type AuthStackParamList = {
    Login: undefined;
    Register: undefined;
};
