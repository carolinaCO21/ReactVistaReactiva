import { Stack, useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { BackHandler, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { createShadow } from '../utils/shadowStyles';

export default function Index() {
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        BackHandler.exitApp();
        return true;
      };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

      return () => backHandler.remove();
    }, [])
  );

  return (
    <>
      <Stack.Screen 
        options={{
          title: 'Menú Principal',
          headerShown: true,
          headerBackVisible: false,
        }}
      />
      <View style={styles.container}>
        <Text style={styles.title}>Gestión de Personas y Departamentos</Text>
        <Text style={styles.subtitle}>Clean Architecture + MVVM</Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.replace('/personas')}
          >
            <Text style={styles.buttonText}>👥 Personas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={() => router.replace('/departamentos')}
          >
            <Text style={styles.buttonText}>🏢 Departamentos</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonGame]}
            onPress={() => router.replace('/adivina')}
          >
            <Text style={styles.buttonText}>🎯 Adivina el Departamento</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 40,
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 300,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
    ...createShadow(3, '#000', 0.2),
  },
  buttonSecondary: {
    backgroundColor: '#34C759',
  },
  buttonGame: {
    backgroundColor: '#FF9500',
  },
  buttonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
});
