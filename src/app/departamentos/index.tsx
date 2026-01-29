import { HeaderBackButton } from '@react-navigation/elements';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { observer } from 'mobx-react-lite';
import React, { useCallback } from 'react';
import {
    ActivityIndicator,
    Alert,
    BackHandler,
    FlatList,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDepartamentoViewModel } from '../../di/useViewModel';
import { Departamento } from '../../domain/models/Departamento';
import { createShadow } from '../../utils/shadowStyles';
import { Toast } from '../../utils/Toast';
import { useToast } from '../../utils/useToast';

const DepartamentosScreen = observer(function DepartamentosScreen() {
  const router = useRouter();
  const viewModel = useDepartamentoViewModel();
  const { departamentos, loading, error } = viewModel;
  const [selectionMode, setSelectionMode] = React.useState(false);
  const [selectedIds, setSelectedIds] = React.useState<Set<number>>(new Set());
  const { toastVisible, toastMessage, toastType, showToast, hideToast } = useToast();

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

  useFocusEffect(
    useCallback(() => {
      viewModel.loadDepartamentos();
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
    const plural = count === 1 ? 'departamento' : 'departamentos';
    
    const doDelete = async () => {
      try {
        for (const id of Array.from(selectedIds)) {
          await viewModel.deleteDepartamento(id);
        }
        showToast(`${count} ${plural} eliminado(s) correctamente`, 'success');
        cancelSelection();
      } catch {
        if (Platform.OS === 'web') {
          showToast('No se pudo eliminar los departamentos', 'error');
        } else {
          Alert.alert('Error', 'No se pudo eliminar los departamentos');
          showToast('No se pudo eliminar los departamentos', 'error');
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

  const handleEdit = (item: Departamento) => {
    router.push(`/departamentos/form?departamento=${encodeURIComponent(JSON.stringify(item))}`);
  };

  const handleViewDetails = (item: Departamento) => {
    router.push(`/departamentos/details?departamento=${encodeURIComponent(JSON.stringify(item))}`);
  };

  const renderItem = ({ item }: { item: Departamento }) => {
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
        <View style={styles.info}>
          <Text style={styles.name}>{item.nombre}</Text>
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

  if (loading && departamentos.length === 0) {
    return (
      <>
        <Stack.Screen options={{ title: 'Departamentos' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#34C759" />
          <Text style={styles.loadingText}>Cargando departamentos...</Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen 
        options={{
          title: 'Departamentos',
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
                  <Text style={styles.title}>{selectedIds.size} seleccionado(s)</Text>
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
                <Text style={styles.title}>Departamentos</Text>
                <Text style={styles.hint}>💡 Mantén pulsado para seleccionar</Text>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => router.push('/departamentos/form')}
                >
                  <Text style={styles.addButtonText}>+ Nuevo Departamento</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.error}>{error}</Text>
              <TouchableOpacity onPress={() => viewModel.loadDepartamentos()} style={styles.retryButton}>
                <Text style={styles.retryText}>Reintentar</Text>
              </TouchableOpacity>
            </View>
          )}
          <FlatList
            data={departamentos}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={departamentos.length === 0 ? styles.emptyList : styles.list}
            refreshing={loading}
            onRefresh={() => viewModel.loadDepartamentos()}
            ListEmptyComponent={
              !loading ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No hay departamentos registrados</Text>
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
    backgroundColor: '#34C759',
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
    backgroundColor: '#34C759',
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
    backgroundColor: '#E8F5E9',
    borderColor: '#34C759',
    borderWidth: 2,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#34C759',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  checkboxText: {
    color: '#34C759',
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
    color: '#34C759',
    fontSize: 16,
    fontWeight: '600',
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

export default DepartamentosScreen;
