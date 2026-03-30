import React, { useState } from 'react';
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, SafeAreaView } from 'react-native';
import { useAppDispatch, useAppSelector } from '@/store';
import { login } from '@/screens/Auth/actions/authActions';
import Button from '@/components/Button';
import Input from '@/components/Input';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/types/navigation';
import Feather from 'react-native-vector-icons/Feather';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
    const dispatch = useAppDispatch();
    const { loading, error } = useAppSelector((state) => state.auth);
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');

    const handleLogin = () => {
        dispatch(login({ email, password }));
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1 px-8 justify-center"
            >
                {/* Minimalist Graphic Header */}
                <View className="items-center mb-10 pt-10">
                    <View className="w-24 h-24 bg-emerald-50 rounded-[32px] items-center justify-center mb-6 border border-emerald-100 shadow-sm shadow-emerald-100">
                        <Feather name="check-circle" size={48} color="#10b981" />
                    </View>
                    <Text className="text-4xl font-extrabold text-gray-900 tracking-tight mb-2">Habits</Text>
                    <Text className="text-base text-gray-400 font-medium tracking-wide">Build the life you want, daily.</Text>
                </View>

                {/* Form Elements */}
                <View className="space-y-5">
                    <View>
                        <Input 
                            placeholder="Email address" 
                            value={email} 
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            className="bg-gray-50 border-gray-100 py-4 px-5 rounded-2xl text-gray-800 font-medium"
                        />
                    </View>
                    
                    <View>
                        <Input
                            placeholder="Password"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            className="bg-gray-50 border-gray-100 py-4 px-5 rounded-2xl text-gray-800 font-medium"
                        />
                    </View>

                    {error ? (
                        <Text className="text-rose-500 font-medium mt-1 ml-2 text-sm">{error}</Text>
                    ) : null}

                    {/* Forgot Password Link */}
                    <TouchableOpacity className="items-end mt-1">
                        <Text className="text-emerald-500 font-bold text-sm">Forgot Password?</Text>
                    </TouchableOpacity>

                    <View className="mt-8">
                        <Button 
                            title={loading ? 'Signing in...' : 'Sign In'} 
                            onPress={handleLogin} 
                            disabled={loading}
                            rounded="xl" 
                            className="bg-emerald-500 py-4 shadow-xl shadow-emerald-200"
                        />
                    </View>
                </View>

                {/* Sign Up Redirect */}
                <View className="mt-12 flex-row justify-center items-center">
                    <Text className="text-gray-400 font-medium text-base">New here? </Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                        <Text className="text-emerald-500 font-black text-base">Create an account</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
