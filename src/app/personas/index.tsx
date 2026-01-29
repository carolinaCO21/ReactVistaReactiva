import { HeaderBackButton } from '@react-navigation/elements';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { observer } from 'mobx-react-lite';
import React, { useCallback } from 'react';
import {
    ActivityIndicator,
    Alert,
    BackHandler,
    FlatList,
    Image,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePersonaViewModel } from '../../di/useViewModel';
import { PersonaWithDepartamentoDto } from '../../domain/dtos/PersonaWithDepartamentoDto';
import { createShadow } from '../../utils/shadowStyles';
import { Toast } from '../../utils/Toast';
import { useToast } from '../../utils/useToast';

const PersonasScreen = observer(function PersonasScreen() {
  const router = useRouter();
  const viewModel = usePersonaViewModel();
  const { personas, loading, error } = viewModel;
  const [selectionMode, setSelectionMode] = React.useState(false);
  const [selectedIds, setSelectedIds] = React.useState<Set<number>>(new Set());
  const { toastVisible, toastMessage, toastType, showToast, hideToast } = useToast();

useFocusEffect(
  useCallback(() => {
    viewModel.loadPersonas();
  }, [viewModel])
);

  const toggleSelection = (id: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleLongPress = (id: number) => {
    setSelectionMode(true);
    setSelectedIds(new Set([id]));
  };

  const cancelSelection = () => {
    setSelectionMode(false);
    setSelectedIds(new Set());
  };

  const handleDeleteSelected = async () => {
    const count = selectedIds.size;
    const plural = count === 1 ? 'persona' : 'personas';
    
    const doDelete = async () => {
      try {
        for (const id of Array.from(selectedIds)) {
          await viewModel.deletePersona(id);
        }
        showToast(`${count} ${plural} eliminada(s) correctamente`, 'success');
        cancelSelection();
      } catch {
        if (Platform.OS === 'web') {
          showToast('No se pudo eliminar las personas', 'error');
        } else {
          Alert.alert('Error', 'No se pudo eliminar las personas');
          showToast('No se pudo eliminar las personas', 'error');
        }
      }
    };

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`¿Estás seguro de eliminar ${count} ${plural}?`);
      if (confirmed) {
        await doDelete();
      }
    } else {
      Alert.alert(
        'Confirmar eliminación',
        `¿Estás seguro de eliminar ${count} ${plural}?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Eliminar', style: 'destructive', onPress: doDelete },
        ]
      );
    }
  };

  const handleEdit = (item: PersonaWithDepartamentoDto) => {
    router.push(`/personas/form?persona=${encodeURIComponent(JSON.stringify(item))}`);
  };

  const handleViewDetails = (item: PersonaWithDepartamentoDto) => {
    router.push(`/personas/details?persona=${encodeURIComponent(JSON.stringify(item))}`);
  };

  const renderItem = ({ item }: { item: PersonaWithDepartamentoDto }) => {
    const isSelected = selectedIds.has(item.id);
    
    return (
      <TouchableOpacity
        style={[styles.card, isSelected && styles.cardSelected]}
        onPress={() => {
          if (selectionMode) {
            toggleSelection(item.id);
          } else {
            handleViewDetails(item);
          }
        }}
        onLongPress={() => handleLongPress(item.id)}
        delayLongPress={500}
      >
        {selectionMode && (
          <View style={styles.checkbox}>
            <Text style={styles.checkboxText}>{isSelected ? '✓' : ''}</Text>
          </View>
        )}
        <Image 
          source={{ uri: item.foto || 'https://i.pravatar.cc/500?img=1' }} 
          style={styles.image} 
        />
        <View style={styles.info}>
          <Text style={styles.name}>{item.nombre} {item.apellido}</Text>
          {item.departamentoNombre && (
            <Text style={styles.department}>🏢 {item.departamentoNombre}</Text>
          )}
          {item.telefono && (
            <Text style={styles.detail}>📱 {item.telefono}</Text>
          )}
          {item.direccion && (
            <Text style={styles.detail} numberOfLines={1}>📍 {item.direccion}</Text>
          )}
        </View>
        {!selectionMode && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={(e) => {
                e.stopPropagation();
                handleEdit(item);
              }}
            >
              <Text style={styles.editText}>✏️</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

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

  if (loading && personas.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Cargando personas...</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen 
        options={{
          title: 'Personas',
          headerLeft: (props) => (
            <HeaderBackButton {...props} onPress={() => router.replace('/')} />
          ),
        }}
      />
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <Toast 
          visible={toastVisible}
          message={toastMessage}
          type={toastType}
          onHide={hideToast}
        />
        <View style={styles.container}>
          <View style={styles.header}>
            {selectionMode ? (
              <>
                <View style={styles.selectionHeader}>
                  <Text style={styles.title}>{selectedIds.size} seleccionada(s)</Text>
                  <TouchableOpacity onPress={cancelSelection}>
                    <Text style={styles.cancelText}>✕ Cancelar</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.selectionActions}>
                  <TouchableOpacity
                    style={[styles.deleteButton, selectedIds.size === 0 && styles.buttonDisabled]}
                    onPress={handleDeleteSelected}
                    disabled={selectedIds.size === 0}
                  >
                    <Text style={styles.deleteButtonText}>🗑️ Eliminar ({selectedIds.size})</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.title}>Personas</Text>
                <Text style={styles.hint}>💡 Mantén pulsado para seleccionar</Text>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => router.push('/personas/form')}
                >
                  <Text style={styles.addButtonText}>+ Nueva Persona</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.error}>{error}</Text>
              <TouchableOpacity onPress={() => viewModel.loadPersonas()} style={styles.retryButton}>
                <Text style={styles.retryText}>Reintentar</Text>
              </TouchableOpacity>
            </View>
          )}
          <FlatList
            data={personas}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={personas.length === 0 ? styles.emptyList : styles.list}
            refreshing={loading}
            onRefresh={() => viewModel.loadPersonas()}
            ListEmptyComponent={
              !loading ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No hay personas registradas</Text>
                </View>
              ) : null
            }
          />
        </View>
      </SafeAreaView>
    </>
  );
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  hint: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  addButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
    fontSize: 16,
  },
  errorContainer: {
    backgroundColor: '#fee',
    padding: 16,
    alignItems: 'center',
  },
  error: {
    color: '#c00',
    textAlign: 'center',
    marginBottom: 8,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 4,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
  list: {
    padding: 16,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    ...createShadow(3, '#000', 0.1),
  },
  cardSelected: {
    backgroundColor: '#E3F2FD',
    borderColor: '#007AFF',
    borderWidth: 2,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#007AFF',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  checkboxText: {
    color: '#007AFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  selectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  selectionActions: {
    flexDirection: 'row',
    gap: 8,
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  cancelText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
    backgroundColor: '#e0e0e0',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
    color: '#333',
  },
  department: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 2,
  },
  detail: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    padding: 8,
  },
  editText: {
    fontSize: 20,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});

export default PersonasScreen;
