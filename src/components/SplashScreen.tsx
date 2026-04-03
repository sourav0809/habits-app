import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Animated, StatusBar, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

interface SplashScreenProps {
  onAnimationComplete?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onAnimationComplete }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    // Initial entry animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      })
    ]).start();
  }, [fadeAnim, scaleAnim, slideAnim]);

  return (
    <View className="flex-1 bg-white items-center justify-center">
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      <Animated.View 
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }, { translateY: slideAnim }],
          alignItems: 'center'
        }}
      >
        <View className="w-40 h-40 bg-white rounded-[40px] items-center justify-center shadow-2xl shadow-emerald-200 border border-emerald-50">
          <Image 
            source={require('../public/logo.png')} 
            className="w-32 h-32"
            resizeMode="contain"
          />
        </View>

        <View className="mt-10 items-center">
          <Text className="text-gray-400 font-extrabold text-[12px] uppercase tracking-[6px] mb-2">HABITS</Text>
          <Text className="text-4xl font-black text-gray-900 tracking-tighter">Tracker</Text>
          
          <View className="w-12 h-1 bg-emerald-500 rounded-full mt-6 mb-6" />
          
          <Text className="text-gray-500 text-center px-10 text-base font-medium leading-6">
            Build better habits,{"\n"}one day at a time.
          </Text>
        </View>
      </Animated.View>

      <Animated.View 
        className="absolute bottom-12"
        style={{ opacity: fadeAnim }}
      >
        <Text className="text-gray-300 text-[10px] uppercase font-bold tracking-widest">
          Version 1.0.0
        </Text>
      </Animated.View>
    </View>
  );
};
