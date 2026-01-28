import { HeaderBackButton } from '@react-navigation/elements';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAdivinaDepartamentoViewModel } from '../../presentation/viewmodels/AdivinaDepartamentoViewModel';
import { createShadow } from '../../utils/shadowStyles';

export default function AdivinaDepartamentoPage() {
  const router = useRouter();
  const {
    state,
    loading,
    error,
    inicializarJuego,
    seleccionarDepartamento,
    verificarAciertos,
  } = useAdivinaDepartamentoViewModel();

  const [modalVisible, setModalVisible] = useState(false);
  const [personaSeleccionada, setPersonaSeleccionada] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      const backAction = () => {
        router.replace('/');
        return true;
      };

      const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

      return () => backHandler.remove();
    }, [router])
  );

  useEffect(() => {
    inicializarJuego();
  }, [inicializarJuego]);

  const handleComprobar = async () => {
    await verificarAciertos();
  };

  const handleVolverAJugar = () => {
    inicializarJuego();
  };

  const abrirSelector = (personaId: number) => {
    setPersonaSeleccionada(personaId);
    setModalVisible(true);
  };

  const seleccionarYCerrar = (personaId: number, deptId: number) => {
    seleccionarDepartamento(personaId, deptId);
    setModalVisible(false);
  };

  if (loading && state.personas.length === 0) {
    return (
      <>
        <Stack.Screen options={{ title: 'Adivina Departamento' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Cargando juego...</Text>
        </View>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Stack.Screen options={{ title: 'Adivina Departamento' }} />
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.button} onPress={inicializarJuego}>
            <Text style={styles.buttonText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen 
        options={{
          title: 'Adivina Departamento',
          headerLeft: (props) => (
            <HeaderBackButton {...props} onPress={() => router.replace('/')} />
          ),
        }}
      />
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.content}>
            <Text style={styles.title}>🎯 Adivina el Departamento</Text>
            <Text style={styles.subtitle}>
              ¿Puedes adivinar a qué departamento según su color pertenece cada empleado ?
            </Text>

            <View style={styles.table}>
              {/* Header */}
              <View style={styles.tableHeader}>
                <Text style={[styles.headerCell, styles.nameColumn]}>Nombre</Text>
                <Text style={[styles.headerCell, styles.lastNameColumn]}>Apellido</Text>
                <Text style={[styles.headerCell, styles.deptColumn]}>Departamento</Text>
              </View>

              {/* Rows */}
              {state.personas.map((persona) => (
                <View
                  key={persona.id}
                  style={{
                    ...styles.tableRow,
                    backgroundColor: persona.color || '#FFFFFF',
                  }}
                >
                  <Text style={[styles.cell, styles.nameColumn]}>{persona.nombre}</Text>
                  <Text style={[styles.cell, styles.lastNameColumn]}>{persona.apellido}</Text>
                  <View style={styles.deptColumn}>
                    {state.isPost ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={persona.esAcierto ? styles.correctText : styles.incorrectText}>
                          {persona.esAcierto ? '✓ ' : 'X'}
                        </Text>
                        {persona.esAcierto && (
                          <Text style={styles.departmentName}>{persona.departamentoCorrectoNombre}</Text>
                        )}
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={styles.selectorButton}
                        onPress={() => abrirSelector(persona.id)}
                      >
                        <Text style={styles.selectorText}>
                          {persona.departamentoSeleccionadoId
                            ? state.departamentos.find(d => d.id === persona.departamentoSeleccionadoId)?.nombre
                            : 'Seleccionar...'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </View>

            {state.mensaje !== '' && (
              <View style={[
                styles.messageContainer,
                state.haGanado ? styles.successMessage : styles.infoMessage
              ]}>
                <Text style={[
                  styles.messageText,
                  state.haGanado ? styles.successText : styles.infoText
                ]}>
                  {state.mensaje}
                </Text>
              </View>
            )}

            <View style={styles.actions}>
              {state.isPost ? (
                <TouchableOpacity
                  style={[styles.button, styles.primaryButton]}
                  onPress={handleVolverAJugar}
                >
                  <Text style={styles.buttonText}>🔄 Volver a Jugar</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.button, styles.primaryButton]}
                  onPress={handleComprobar}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.buttonText}>✓ Comprobar</Text>
                  )}
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={() => router.replace('/')}
              >
                <Text style={styles.secondaryButtonText}>⬅️ Volver al Inicio</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Modal para selección */}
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
                  {state.departamentos.map((dept) => (
                    <TouchableOpacity
                      key={dept.id}
                      style={styles.optionButton}
                      onPress={() => personaSeleccionada && seleccionarYCerrar(personaSeleccionada, dept.id)}
                    >
                      <Text style={styles.optionText}>{dept.nombre}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <TouchableOpacity
                  style={styles.cancelButton}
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
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  centered: {
    flex: 1,
    backgroundColor: '#1a1a1a',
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
    fontSize: 16,
    color: '#c00',
    marginBottom: 16,
    textAlign: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 24,
  },
  table: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    ...createShadow(3, '#000', 0.1),
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    padding: 12,
  },
  headerCell: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    padding: 12,
    minHeight: 60,
    alignItems: 'center',
  },
  cell: {
    fontSize: 14,
    color: '#333',
  },
  nameColumn: {
    flex: 2,
  },
  lastNameColumn: {
    flex: 2,
  },
  deptColumn: {
    flex: 3,
  },
  correctText: {
    color: '#0a0',
    fontWeight: '600',
  },
  incorrectText: {
    color: '#c00',
    fontWeight: '600',
  },
  departmentName: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
  },
  messageContainer: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  infoMessage: {
    backgroundColor: '#e3f2fd',
  },
  successMessage: {
    backgroundColor: '#e8f5e9',
  },
  messageText: {
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '600',
  },
  infoText: {
    color: '#1976d2',
  },
  successText: {
    color: '#2e7d32',
  },
  actions: {
    gap: 12,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  selectorButton: {
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  selectorText: {
    fontSize: 14,
    color: '#333',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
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
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  optionButton: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
  },
  cancelButton: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
  },
  cancelText: {
    textAlign: 'center',
    color: '#007AFF',
    fontWeight: '600',
  },
});
