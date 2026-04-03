import React, { useEffect, useRef } from 'react';
import { View, Animated } from 'react-native';

interface LogSkeletonProps {
  count?: number;
}

export const LogSkeleton: React.FC<LogSkeletonProps> = ({ count = 3 }) => {
  const pulseAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  return (
    <View>
      {Array.from({ length: count }).map((_, index) => (
        <Animated.View
          key={index}
          style={{ opacity: pulseAnim }}
          className="bg-white rounded-[28px] p-4 mb-4 flex-row items-center shadow-sm border border-gray-50"
        >
          <View className="w-12 h-12 bg-gray-100 rounded-2xl mr-4" />
          <View className="flex-1">
            <View className="h-4 bg-gray-100 rounded-md w-3/4 mb-2" />
            <View className="h-3 bg-gray-50 rounded-md w-1/2" />
          </View>
          <View className="w-16 h-8 bg-gray-50 rounded-lg" />
        </Animated.View>
      ))}
    </View>
  );
};
