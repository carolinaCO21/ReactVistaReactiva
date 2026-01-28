import DateTimePicker from '@react-native-community/datetimepicker';
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Departamento } from '../../domain/models/Departamento';
import { Persona } from '../../domain/models/Persona';
import { useDepartamentoViewModel } from '../../presentation/viewmodels/DepartamentoViewModel';
import { usePersonaViewModel } from '../../presentation/viewmodels/PersonaViewModel';
import { Toast } from '../../utils/Toast';
import { useToast } from '../../utils/useToast';

export default function PersonaFormRoute() {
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

  const isEditing = !!personaParam;

  const [persona, setPersona] = useState<Persona | undefined>(personaParam);
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState<Date | undefined>(undefined);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [direccion, setDireccion] = useState('');
  const [telefono, setTelefono] = useState('');
  const [foto, setFoto] = useState('');
  const [departamentoId, setDepartamentoId] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  const [modalVisible, setModalVisible] = useState(false);

  const { getPersonaById, createPersona, updatePersona } = usePersonaViewModel();
  const departamentoViewModel = useDepartamentoViewModel();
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

  useEffect(() => {
    loadDepartamentos();
    if (isEditing && personaParam) {
      loadPersonaCompleta();
    }
  }, []);

  useEffect(() => {
    setDepartamentos(departamentoViewModel.departamentos);
  }, [departamentoViewModel.departamentos]);

  const loadPersonaCompleta = async () => {
    if (!personaParam?.id) return;
    
    setLoading(true);
    try {
      const fullPersona = await getPersonaById(personaParam.id);
      setPersona(fullPersona);
      setNombre(fullPersona.nombre);
      setApellido(fullPersona.apellido);
      setFechaNacimiento(fullPersona.fechaNacimiento ? new Date(fullPersona.fechaNacimiento) : undefined);
      setDireccion(fullPersona.direccion || '');
      setTelefono(fullPersona.telefono || '');
      setFoto(fullPersona.foto || '');
      setDepartamentoId(fullPersona.departamentoId);
    } catch {
      Alert.alert('Error', 'No se pudieron cargar los datos de la persona');
      showToast('No se pudieron cargar los datos de la persona', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadDepartamentos = async () => {
    try {
      await departamentoViewModel.loadDepartamentos();
      setDepartamentos(departamentoViewModel.departamentos);
    } catch {
      // Error cargando departamentos
    }
  };

  const handleSave = async () => {
    if (!isEditing) {
      if (!nombre.trim() || !apellido.trim() || !direccion.trim() || !telefono.trim() || !departamentoId) {
        Alert.alert('Error', 'Nombre, apellido, dirección, teléfono y departamento son obligatorios');
        showToast('Nombre, apellido, dirección, teléfono y departamento son obligatorios', 'error');
        return;
      }
    } else {
      if (!nombre.trim() || !apellido.trim() || !direccion.trim() || !telefono.trim()) {
        Alert.alert('Error', 'Nombre, apellido, dirección y teléfono son obligatorios');
        showToast('Nombre, apellido, dirección y teléfono son obligatorios', 'error');
        return;
      }
    }

    setLoading(true);
    try {
      let fechaISO: string | undefined = undefined;
      if (fechaNacimiento) {
        if (isNaN(fechaNacimiento.getTime())) {
          Alert.alert('Error', 'La fecha de nacimiento no es válida');
          showToast('La fecha de nacimiento no es válida', 'error');
          setLoading(false);
          return;
        }
        fechaISO = fechaNacimiento.toISOString();
      }

      const personaData: any = {
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        fechaNacimiento: fechaISO,
        direccion: direccion.trim(),
        telefono: telefono.trim(),
        foto: foto.trim() || 'https://i.pravatar.cc/500?img=1',
        departamentoId: departamentoId || null,
      };

      if (isEditing && persona) {
        personaData.id = persona.id;
        await updatePersona(persona.id, personaData);
        
        const updatedPersona = await getPersonaById(persona.id);
        
        showToast('Persona actualizada correctamente', 'success');
        Alert.alert('Éxito', 'Persona actualizada correctamente', [
          {
            text: 'OK',
            onPress: () => {
              router.replace(`/personas/details?persona=${encodeURIComponent(JSON.stringify(updatedPersona))}`);
            }
          }
        ]);
      } else {
        await createPersona(personaData);
        showToast('Persona creada correctamente', 'success');
        Alert.alert('Éxito', 'Persona creada correctamente', [
          {
            text: 'OK',
            onPress: () => router.back()
          }
        ]);
      }
    } catch (error: any) {
      const mensaje = error.message || 'No se pudo guardar la persona';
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
          title: personaParam ? 'Editar Persona' : 'Nueva Persona',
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
              {isEditing ? 'Editar Persona' : 'Nueva Persona'}
            </Text>

            <Text style={styles.label}>Nombre *</Text>
            <TextInput
              style={styles.input}
              value={nombre}
              onChangeText={setNombre}
              placeholder="Ingrese el nombre"
            />

            <Text style={styles.label}>Apellido *</Text>
            <TextInput
              style={styles.input}
              value={apellido}
              onChangeText={setApellido}
              placeholder="Ingrese el apellido"
            />

            <Text style={styles.label}>Fecha de Nacimiento</Text>
            {Platform.OS === 'web' ? (
              <input
                type="date"
                value={fechaNacimiento ? fechaNacimiento.toISOString().split('T')[0] : ''}
                max={new Date().toISOString().split('T')[0]}
                min="1924-01-01"
                onChange={(e) => {
                  if (e.target.value) {
                    setFechaNacimiento(new Date(e.target.value));
                  } else {
                    setFechaNacimiento(undefined);
                  }
                }}
                style={{
                  backgroundColor: '#fff',
                  border: '1px solid #ddd',
                  borderRadius: 8,
                  padding: 12,
                  fontSize: 16,
                  marginBottom: 16,
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              />
            ) : (
              <>
                <TouchableOpacity
                  style={styles.pickerButton}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={styles.pickerButtonText}>
                    {fechaNacimiento 
                      ? fechaNacimiento.toLocaleDateString('es-ES')
                      : 'Seleccionar fecha de nacimiento...'}
                  </Text>
                  <Text style={styles.pickerIcon}>📅</Text>
                </TouchableOpacity>

                {showDatePicker && (
                  <DateTimePicker
                    value={fechaNacimiento || new Date()}
                    mode="date"
                    display="default"
                    maximumDate={new Date()}
                    minimumDate={new Date(1924, 0, 1)}
                    onChange={(event: any, selectedDate?: Date) => {
                      setShowDatePicker(Platform.OS === 'ios');
                      if (selectedDate) {
                        setFechaNacimiento(selectedDate);
                      }
                    }}
                  />
                )}
              </>
            )}

            <Text style={styles.label}>Dirección *</Text>
            <TextInput
              style={styles.input}
              value={direccion}
              onChangeText={setDireccion}
              placeholder="Ingrese la dirección"
            />

            <Text style={styles.label}>Teléfono *</Text>
            <TextInput
              style={styles.input}
              value={telefono}
              onChangeText={setTelefono}
              placeholder="Ej: 123456789"
              keyboardType="phone-pad"
            />

            <Text style={styles.label}>URL Foto</Text>
            <TextInput
              style={styles.input}
              value={foto}
              onChangeText={setFoto}
              placeholder="https://ejemplo.com/foto.jpg"
              autoCapitalize="none"
            />

            <Text style={styles.label}>Departamento {!isEditing && '*'}</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.pickerButtonText}>
                {departamentoId 
                  ? departamentos.find(d => d.id === departamentoId)?.nombre || 'Seleccionar departamento...'
                  : 'Seleccionar departamento...'}
              </Text>
              <Text style={styles.pickerIcon}>▼</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Guardar</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => router.back()}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>

          <Modal
            visible={modalVisible}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Seleccionar Departamento</Text>
                <ScrollView>
                  <TouchableOpacity
                    style={styles.optionButton}
                    onPress={() => {
                      setDepartamentoId(undefined);
                      setModalVisible(false);
                    }}
                  >
                    <Text style={styles.optionText}>Sin departamento</Text>
                  </TouchableOpacity>
                  {departamentos.map((dept) => (
                    <TouchableOpacity
                      key={dept.id}
                      style={styles.optionButton}
                      onPress={() => {
                        setDepartamentoId(dept.id);
                        setModalVisible(false);
                      }}
                    >
                      <Text style={styles.optionText}>{dept.nombre}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <TouchableOpacity
                  style={styles.cancelModalButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.cancelText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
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
  pickerButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  pickerIcon: {
    fontSize: 12,
    color: '#666',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '80%',
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  optionButton: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
  },
  cancelModalButton: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
});
