import { HeaderBackButton } from '@react-navigation/elements';
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PersonaWithDepartamentoDto } from '../../domain/dtos/PersonaWithDepartamentoDto';
import { Persona } from '../../domain/models/Persona';
import { usePersonaViewModel } from '../../presentation/viewmodels/PersonaViewModel';
import { createShadow } from '../../utils/shadowStyles';

export default function PersonaDetailsPage() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const personaParam: Persona | undefined = params.persona ? (() => {
    const parsed = JSON.parse(params.persona as string);
    return {
      id: parsed.id,
      nombre: parsed.nombre,
      apellido: parsed.apellido,
      fechaNacimiento: parsed.fechaNacimiento,
      direccion: parsed.direccion,
      telefono: parsed.telefono,
      foto: parsed.foto,
      departamentoId: parsed.departamentoId,
    };
  })() : undefined;

  const [persona, setPersona] = useState<PersonaWithDepartamentoDto | null>(null);
  const [loading, setLoading] = useState(true);
  const { getPersonaById } = usePersonaViewModel();

  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        router.replace('/personas');
        return true;
      };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
      
      // Recargar datos cada vez que la pantalla obtiene el foco
      loadPersonaDetails();

      return () => backHandler.remove();
    }, [router, personaParam?.id])
  );

  const loadPersonaDetails = async () => {
    if (!personaParam?.id) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    try {
      const fullPersona = await getPersonaById(personaParam.id);
      setPersona(fullPersona);
    } catch {
      // Error loading
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'No especificada';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES');
  };

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Detalles de Persona' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Cargando detalles...</Text>
        </View>
      </>
    );
  }

  if (!persona) {
    return (
      <>
        <Stack.Screen options={{ title: 'Detalles de Persona' }} />
        <View style={styles.centered}>
          <Text style={styles.errorText}>No se encontró la persona</Text>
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
          title: 'Detalles de Persona',
          headerLeft: (props) => (
            <HeaderBackButton {...props} onPress={() => router.replace('/personas')} />
          ),
        }}
      />
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView style={styles.container}>
          <View style={styles.content}>
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: persona.foto || 'https://i.pravatar.cc/500?img=1' }}
                style={styles.image}
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.title}>Información Personal</Text>
              
           

              <View style={styles.field}>
                <Text style={styles.label}>Nombre:</Text>
                <Text style={styles.value}>{persona.nombre}</Text>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Apellido:</Text>
                <Text style={styles.value}>{persona.apellido}</Text>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Fecha de Nacimiento:</Text>
                <Text style={styles.value}>{formatDate(persona.fechaNacimiento)}</Text>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Teléfono:</Text>
                <Text style={styles.value}>{persona.telefono || 'No especificado'}</Text>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Dirección:</Text>
                <Text style={styles.value}>{persona.direccion || 'No especificada'}</Text>
              </View>

              {persona.departamentoNombre && (
                <View style={styles.field}>
                  <Text style={styles.label}>Departamento:</Text>
                  <Text style={styles.valueDepartment}>{persona.departamentoNombre}</Text>
                </View>
              )}
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => router.push(`/personas/form?persona=${encodeURIComponent(JSON.stringify(persona))}`)}
              >
                <Text style={styles.editButtonText}>✏️ Editar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.navigate('/personas')}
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
  imageContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  image: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#e0e0e0',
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
  valueDepartment: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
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
