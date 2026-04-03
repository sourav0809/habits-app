import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {AuthStackParamList} from '@/types/navigation';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Feather from 'react-native-vector-icons/Feather';
import { useAppDispatch, useAppSelector } from '@/store';
import { register, clearError } from '@/screens/Auth/actions/authActions';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export default function RegisterScreen({navigation}: Props) {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = () => {
    dispatch(register({ name, email, password }));
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1">
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            paddingHorizontal: 32,
            paddingVertical: 20,
          }}>
          {/* Minimalist Graphic Header */}
          <View className="items-center mb-10 mt-6">
            <View className="w-20 h-20 bg-emerald-50 rounded-full items-center justify-center mb-5 border border-emerald-100 shadow-sm shadow-emerald-100">
              <Feather name="trending-up" size={36} color="#10b981" />
            </View>
            <Text className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
              Get Started
            </Text>
            <Text className="text-sm text-gray-400 font-medium text-center">
              Your journey to better habits begins here
            </Text>
          </View>

          {/* Form Elements */}
          <View className="space-y-4">
            <View>
              <Input
                placeholder="Full Name"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (error) {
                    dispatch(clearError());
                  }
                }}
                autoCapitalize="words"
                className="bg-gray-50 border-gray-100 py-4 px-5 rounded-2xl text-gray-800 font-medium"
              />
            </View>

            <View>
              <Input
                placeholder="Email address"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (error) {
                    dispatch(clearError());
                  }
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                className="bg-gray-50 border-gray-100 py-4 px-5 rounded-2xl text-gray-800 font-medium"
              />
            </View>

            <View>
              <Input
                placeholder="Create a password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (error) {
                    dispatch(clearError());
                  }
                }}
                secureTextEntry
                className="bg-gray-50 border-gray-100 py-4 px-5 rounded-2xl text-gray-800 font-medium"
              />
            </View>

            <View className="mt-8">
              {error ? (
                  <Text className="text-rose-500 font-medium mb-3 text-sm text-center">{error}</Text>
              ) : null}
              <Button
                title={loading ? 'Creating Account...' : 'Create Account'}
                onPress={handleRegister}
                disabled={loading}
                loading={loading}
                rounded="xl"
                className="bg-emerald-500 py-4 shadow-xl shadow-emerald-200"
              />
            </View>
          </View>

          {/* Login Redirect */}
          <View className="mt-10 mb-4 flex-row justify-center items-center">
            <Text className="text-gray-400 font-medium text-base">
              Already a member?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.replace('Login')}>
              <Text className="text-emerald-500 font-black text-base">
                Sign In
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
