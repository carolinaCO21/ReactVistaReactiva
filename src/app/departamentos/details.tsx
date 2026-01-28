import { HeaderBackButton } from '@react-navigation/elements';
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Departamento } from '../../domain/models/Departamento';
import { useDepartamentoViewModel } from '../../presentation/viewmodels/DepartamentoViewModel';
import { createShadow } from '../../utils/shadowStyles';

export default function DepartamentoDetailsPage() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const departamentoParam: Departamento | undefined = params.departamento ? (() => {
    const parsed = JSON.parse(params.departamento as string);
    return {
      id: parsed.id,
      nombre: parsed.nombre,
    };
  })() : undefined;

  const [departamento, setDepartamento] = useState<Departamento | null>(null);
  const [loading, setLoading] = useState(true);
  const { getDepartamentoById } = useDepartamentoViewModel();

  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        router.replace('/departamentos');
        return true;
      };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

      return () => backHandler.remove();
    }, [router])
  );

  useFocusEffect(
    useCallback(() => {
      loadDepartamentoDetails();
    }, [])
  );

  const loadDepartamentoDetails = async () => {
    if (!departamentoParam?.id) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    try {
      const fullDepartamento = await getDepartamentoById(departamentoParam.id);
      setDepartamento(fullDepartamento);
    } catch {
      // Error loading
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Detalles de Departamento' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#34C759" />
          <Text style={styles.loadingText}>Cargando detalles...</Text>
        </View>
      </>
    );
  }

  if (!departamento) {
    return (
      <>
        <Stack.Screen options={{ title: 'Detalles de Departamento' }} />
        <View style={styles.centered}>
          <Text style={styles.errorText}>No se encontró el departamento</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>Volver</Text>
          </TouchableOpacity>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen 
        options={{
          title: 'Detalles de Departamento',
          headerLeft: (props) => (
            <HeaderBackButton {...props} onPress={() => router.replace('/departamentos')} />
          ),
        }}
      />
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView style={styles.container}>
          <View style={styles.content}>
            <View style={styles.card}>
              <Text style={styles.title}>Información del Departamento</Text>
            
              <View style={styles.field}>
                <Text style={styles.label}>Nombre:</Text>
                <Text style={styles.value}>{departamento.nombre}</Text>
              </View>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => router.push(`/departamentos/form?departamento=${encodeURIComponent(JSON.stringify(departamento))}`)}
              >
                <Text style={styles.editButtonText}>✏️ Editar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.navigate('/departamentos')}
              >
                <Text style={styles.backButtonText}>⬅️ Volver a Lista</Text>
              </TouchableOpacity>
            </View>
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
  content: {
    padding: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
    fontSize: 16,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    ...createShadow(3, '#000', 0.1),
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  actions: {
    gap: 12,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  editButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  backButton: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
