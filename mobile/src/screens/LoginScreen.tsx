import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { authService } from '../services/authService';
import { useListaStore } from '../store/listaStore';

interface Props {
  onLoginSuccess: () => void;
}

export function LoginScreen({ onLoginSuccess }: Props) {
  const { setUser, setAuthenticated } = useListaStore();
  const [modo, setModo] = useState<'login' | 'registro'>('login');
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [senha, setSenha] = useState('');
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!telefone.trim() || !senha.trim()) {
      Alert.alert('Atenção', 'Preencha todos os campos');
      return;
    }

    if (modo === 'registro' && !nome.trim()) {
      Alert.alert('Atenção', 'Informe seu nome');
      return;
    }

    setIsLoading(true);
    try {
      let result;
      if (modo === 'login') {
        result = await authService.login({ telefone: telefone.trim(), senha });
      } else {
        result = await authService.register({
          nome: nome.trim(),
          telefone: telefone.trim(),
          senha,
        });
      }

      setUser(result.user);
      setAuthenticated(true);
      onLoginSuccess();
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        (modo === 'login' ? 'Credenciais inválidas' : 'Erro ao cadastrar');
      Alert.alert('Erro', msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Ionicons name="cart" size={48} color="#fff" />
          </View>
          <Text style={styles.logoTitulo}>SmartList AI</Text>
          <Text style={styles.logoSubtitulo}>Lista de compras inteligente</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          {/* Tabs */}
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, modo === 'login' && styles.tabAtivo]}
              onPress={() => setModo('login')}
            >
              <Text style={[styles.tabTexto, modo === 'login' && styles.tabTextoAtivo]}>
                Entrar
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, modo === 'registro' && styles.tabAtivo]}
              onPress={() => setModo('registro')}
            >
              <Text style={[styles.tabTexto, modo === 'registro' && styles.tabTextoAtivo]}>
                Cadastrar
              </Text>
            </TouchableOpacity>
          </View>

          {/* Campos */}
          {modo === 'registro' && (
            <View style={styles.campo}>
              <Ionicons name="person-outline" size={20} color="#9E9E9E" style={styles.campoIcon} />
              <TextInput
                style={styles.input}
                placeholder="Seu nome"
                placeholderTextColor="#BDBDBD"
                value={nome}
                onChangeText={setNome}
                autoCapitalize="words"
              />
            </View>
          )}

          <View style={styles.campo}>
            <Ionicons name="call-outline" size={20} color="#9E9E9E" style={styles.campoIcon} />
            <TextInput
              style={styles.input}
              placeholder="Telefone (somente números)"
              placeholderTextColor="#BDBDBD"
              value={telefone}
              onChangeText={setTelefone}
              keyboardType="phone-pad"
              maxLength={15}
            />
          </View>

          <View style={styles.campo}>
            <Ionicons name="lock-closed-outline" size={20} color="#9E9E9E" style={styles.campoIcon} />
            <TextInput
              style={[styles.input, styles.inputSenha]}
              placeholder="Senha"
              placeholderTextColor="#BDBDBD"
              value={senha}
              onChangeText={setSenha}
              secureTextEntry={!senhaVisivel}
            />
            <TouchableOpacity onPress={() => setSenhaVisivel(!senhaVisivel)} style={styles.senhaIcon}>
              <Ionicons
                name={senhaVisivel ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color="#9E9E9E"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.botao, isLoading && styles.botaoLoading]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.botaoTexto}>
                {modo === 'login' ? 'Entrar' : 'Criar Conta'}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.dica}>
          💡 Após entrar, você pode enviar mensagens via WhatsApp para adicionar itens à sua lista!
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4CAF50',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logoTitulo: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
  },
  logoSubtitulo: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  tabs: {
    flexDirection: 'row',
    marginBottom: 24,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabAtivo: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabTexto: {
    fontSize: 14,
    color: '#9E9E9E',
    fontWeight: '500',
  },
  tabTextoAtivo: {
    color: '#4CAF50',
    fontWeight: '700',
  },
  campo: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 14,
    backgroundColor: '#FAFAFA',
  },
  campoIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1A1A1A',
  },
  inputSenha: {
    paddingRight: 40,
  },
  senhaIcon: {
    position: 'absolute',
    right: 12,
  },
  botao: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  botaoLoading: {
    opacity: 0.7,
  },
  botaoTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  dica: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    marginTop: 24,
    lineHeight: 20,
  },
});
