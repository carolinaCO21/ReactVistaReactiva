import React, { useEffect } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { createShadow } from './shadowStyles';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  message: string;
  type: ToastType;
  visible: boolean;
  onHide: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({ 
  message, 
  type, 
  visible, 
  onHide,
  duration = 3000 
}) => {
  const opacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.delay(duration),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onHide();
      });
    }
  }, [visible]);

  if (!visible) {
    return null;
  }

  const backgroundColor = 
    type === 'success' ? '#4CAF50' : 
    type === 'error' ? '#F44336' : 
    '#2196F3';

  return (
    <Animated.View 
      style={[
        styles.container, 
        { backgroundColor, opacity }
      ]}
    >
      <Text style={styles.message}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 8,
    ...createShadow(5, '#000', 0.25),
    zIndex: 9999,
  },
  message: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
