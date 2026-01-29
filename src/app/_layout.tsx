import { Drawer } from "expo-router/drawer";
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor="#000000" translucent={false} />
        <View style={styles.container}>
          <Drawer 
            screenOptions={{
              headerShown: true,
              headerStyle: {
                backgroundColor: '#007AFF',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
              drawerActiveBackgroundColor: '#007AFF',
              drawerActiveTintColor: '#fff',
              drawerInactiveTintColor: '#333',
              drawerLabelStyle: {
                fontSize: 16,
                fontWeight: '600',
              },
            }}
          >
            <Drawer.Screen
              name="index"
              options={{
                title: 'Inicio',
                drawerLabel: '🏠 Inicio',
              }}
            />
            <Drawer.Screen
              name="personas/index"
              options={{
                title: 'Personas',
                drawerLabel: '👥 Personas',
              }}
            />
            <Drawer.Screen
              name="departamentos/index"
              options={{
                title: 'Departamentos',
                drawerLabel: '🏢 Departamentos',
              }}
            />
            <Drawer.Screen
              name="personas/form"
              options={{
                drawerItemStyle: { display: 'none' },
              }}
            />
            <Drawer.Screen
              name="personas/details"
              options={{
                drawerItemStyle: { display: 'none' },
              }}
            />
            <Drawer.Screen
              name="departamentos/form"
              options={{
                drawerItemStyle: { display: 'none' },
              }}
            />
            <Drawer.Screen
              name="departamentos/details"
              options={{
                drawerItemStyle: { display: 'none' },
              }}
            />
          </Drawer>
        </View>
        <View style={styles.bottomBar} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: '#1a1a1a',
    zIndex: -1,
  },
});
