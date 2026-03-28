import React, { useState, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AddItemModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (texto: string) => Promise<void>;
}

const DICAS = [
  'Ex: "duas maçãs"',
  'Ex: "uma dúzia de ovos"',
  'Ex: "3 kg de arroz"',
  'Ex: "meia dúzia de laranjas"',
  'Ex: "500g de carne"',
];

export function AddItemModal({ visible, onClose, onAdd }: AddItemModalProps) {
  const [texto, setTexto] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [dicaIdx] = useState(() => Math.floor(Math.random() * DICAS.length));
  const inputRef = useRef<TextInput>(null);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleAdd = async () => {
    if (!texto.trim()) {
      shake();
      return;
    }

    setIsLoading(true);
    try {
      await onAdd(texto.trim());
      setTexto('');
      onClose();
    } catch {
      shake();
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setTexto('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
      onShow={() => setTimeout(() => inputRef.current?.focus(), 100)}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity style={styles.backdrop} onPress={handleClose} activeOpacity={1} />

        <View style={styles.sheet}>
          {/* Handle */}
          <View style={styles.handle} />

          <Text style={styles.titulo}>Adicionar Item</Text>
          <Text style={styles.subtitulo}>
            Use linguagem natural ou número{'\n'}— o SmartList interpreta pra você!
          </Text>

          <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              placeholder={DICAS[dicaIdx]}
              placeholderTextColor="#BDBDBD"
              value={texto}
              onChangeText={setTexto}
              onSubmitEditing={handleAdd}
              returnKeyType="done"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isLoading}
            />
          </Animated.View>

          <View style={styles.botoes}>
            <TouchableOpacity style={styles.botaoCancelar} onPress={handleClose}>
              <Text style={styles.textoCancelar}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.botaoAdicionar, !texto.trim() && styles.botaoDesabilitado]}
              onPress={handleAdd}
              disabled={isLoading || !texto.trim()}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Ionicons name="add" size={20} color="#fff" />
                  <Text style={styles.textoAdicionar}>Adicionar</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 36,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  titulo: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 6,
  },
  subtitulo: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 20,
    lineHeight: 20,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1A1A1A',
    backgroundColor: '#FAFAFA',
    marginBottom: 20,
  },
  botoes: {
    flexDirection: 'row',
    gap: 12,
  },
  botaoCancelar: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  textoCancelar: {
    fontSize: 16,
    color: '#757575',
    fontWeight: '500',
  },
  botaoAdicionar: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  botaoDesabilitado: {
    backgroundColor: '#A5D6A7',
  },
  textoAdicionar: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
});
