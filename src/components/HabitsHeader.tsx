import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useAppSelector } from '@/store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';

interface HabitsHeaderProps {
  showProfile?: boolean;
  onProfilePress?: () => void;
}

export const HabitsHeader: React.FC<HabitsHeaderProps> = ({ 
  showProfile = true,
  onProfilePress 
}) => {
  const insets = useSafeAreaInsets();
  const { user } = useAppSelector(state => state.auth);

  return (
    <View 
      className="bg-white px-6 pb-6 pt-2 rounded-b-[40px] shadow-sm shadow-emerald-50 border-b border-gray-50 flex-row justify-between items-center"
      style={{ paddingTop: insets.top + 8 }}
    >
      <View className="flex-row items-center">
        <View className="w-10 h-10 bg-emerald-500 rounded-[14px] items-center justify-center mr-3 shadow-md shadow-emerald-100">
          <Feather name="layers" size={20} color="#fff" />
        </View>
        <View>
          <Text className="text-gray-400 font-extrabold text-[10px] uppercase tracking-[3px] mb-0.5">HABITS</Text>
          <Text className="text-2xl font-black text-gray-900 tracking-tight">Tracker</Text>
        </View>
      </View>

      {showProfile && (
        <TouchableOpacity
          onPress={onProfilePress}
          className="w-12 h-12 bg-white rounded-2xl items-center justify-center border border-emerald-50 shadow-sm shadow-emerald-50"
        >
          <View className="w-10 h-10 bg-emerald-50 rounded-xl items-center justify-center">
             <Text className="text-emerald-600 font-bold text-lg">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </Text>
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
};
