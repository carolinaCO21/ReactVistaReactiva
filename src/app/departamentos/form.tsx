import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  BackHandler,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Departamento } from '../../domain/models/Departamento';
import { useDepartamentoViewModel } from '../../presentation/viewmodels/DepartamentoViewModel';
import { Toast } from '../../utils/Toast';
import { useToast } from '../../utils/useToast';

export default function DepartamentoFormRoute() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const departamento: Departamento | undefined = params.departamento ? (() => {
    const parsed = JSON.parse(params.departamento as string);
    return {
      id: parsed.id,
      nombre: parsed.nombre,
    };
  })() : undefined;

  const isEditing = !!departamento;

  const [nombre, setNombre] = useState(departamento?.nombre || '');
  const [loading, setLoading] = useState(false);

  const { createDepartamento, updateDepartamento } = useDepartamentoViewModel();
  const { toastVisible, toastMessage, toastType, showToast, hideToast } = useToast();

  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        router.back();
        return true;
      };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

      return () => backHandler.remove();
    }, [router])
  );

  const handleSave = async () => {
    if (!nombre.trim()) {
      Alert.alert('Error', 'El nombre es obligatorio');
      showToast('El nombre es obligatorio', 'error');
      return;
    }

    setLoading(true);
    try {
      const departamentoData = {
        nombre: nombre.trim(),
      };

      if (isEditing && departamento) {
        await updateDepartamento(departamento.id, departamentoData);
        Alert.alert('Éxito', 'Departamento actualizado correctamente');
        showToast('Departamento actualizado correctamente', 'success');
      } else {
        await createDepartamento(departamentoData);
        Alert.alert('Éxito', 'Departamento creado correctamente');
        showToast('Departamento creado correctamente', 'success');
      }
      router.back();
    } catch (error: any) {
      const mensaje = error?.message || 'No se pudo guardar el departamento';
      Alert.alert('Error', mensaje);
      showToast(mensaje, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen 
        options={{
          title: departamento ? 'Editar Departamento' : 'Nuevo Departamento',
        }}
      />
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <Toast 
          visible={toastVisible}
          message={toastMessage}
          type={toastType}
          onHide={hideToast}
        />
        <ScrollView style={styles.container}>
          <View style={styles.form}>
            <Text style={styles.title}>
              {isEditing ? 'Editar Departamento' : 'Nuevo Departamento'}
            </Text>

            <Text style={styles.label}>Nombre *</Text>
            <TextInput
              style={styles.input}
              value={nombre}
              onChangeText={setNombre}
              placeholder="Ingrese el nombre del departamento"
            />

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Guardando...' : 'Guardar'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => router.back()}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  form: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  cancelButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
