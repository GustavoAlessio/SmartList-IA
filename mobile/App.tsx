import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { LoginScreen } from './src/screens/LoginScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { authService } from './src/services/authService';
import { socketService } from './src/services/socketService';
import { useListaStore } from './src/store/listaStore';
import { getToken } from './src/services/api';

type Screen = 'login' | 'home' | 'history';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const { setUser, setAuthenticated, reset } = useListaStore();

  // Verifica se há sessão ativa ao iniciar o app
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await getToken();
      if (token) {
        const user = await authService.getMe();
        if (user) {
          setUser(user);
          setAuthenticated(true);
          setCurrentScreen('home');
        }
      }
    } catch {
      // Sem sessão válida
    } finally {
      setIsCheckingAuth(false);
    }
  };

  const handleLoginSuccess = () => {
    setCurrentScreen('home');
  };

  const handleLogout = async () => {
    await authService.logout();
    socketService.disconnect();
    reset();
    setCurrentScreen('login');
  };

  if (isCheckingAuth) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        {currentScreen === 'login' && (
          <LoginScreen onLoginSuccess={handleLoginSuccess} />
        )}
        {currentScreen === 'home' && (
          <HomeScreen
            onLogout={handleLogout}
            onHistory={() => setCurrentScreen('history')}
          />
        )}
        {currentScreen === 'history' && (
          <HistoryScreen onBack={() => setCurrentScreen('home')} />
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
});
