import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ItemCard } from '../components/ItemCard';
import { AddItemModal } from '../components/AddItemModal';
import { useLista } from '../hooks/useLista';
import { useWebSocket } from '../hooks/useWebSocket';
import { useListaStore } from '../store/listaStore';
import { Item } from '../types';

interface Props {
  onLogout: () => void;
  onHistory: () => void;
}

export function HomeScreen({ onLogout, onHistory }: Props) {
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { user, contagem } = useListaStore();
  const {
    lista,
    itens,
    isLoading,
    carregarListaAtiva,
    adicionarItem,
    marcarComprado,
    removerItem,
    atualizarQuantidade,
  } = useLista();

  // Conecta WebSocket para receber atualizações em tempo real
  useWebSocket(lista?._id);

  useEffect(() => {
    carregarListaAtiva();
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await carregarListaAtiva();
    setIsRefreshing(false);
  }, [carregarListaAtiva]);

  const handleAdicionarItem = async (texto: string) => {
    await adicionarItem({ texto });
  };

  const handleLogout = () => {
    Alert.alert('Sair', 'Deseja sair da conta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', onPress: onLogout, style: 'destructive' },
    ]);
  };

  const itensNaoComprados = itens.filter((i) => !i.comprado);
  const itensComprados = itens.filter((i) => i.comprado);

  const renderItem = ({ item }: { item: Item }) => (
    <ItemCard
      item={item}
      onToggleComprado={marcarComprado}
      onRemover={removerItem}
      onEditarQuantidade={atualizarQuantidade}
    />
  );

  const renderSeparador = () => <View style={styles.separador} />;

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="cart-outline" size={80} color="#E0E0E0" />
      <Text style={styles.emptyTitulo}>Lista vazia</Text>
      <Text style={styles.emptySubtitulo}>
        Toque no botão + para adicionar itens{'\n'}ou envie uma mensagem no WhatsApp!
      </Text>
    </View>
  );

  const dataComSeparador = [
    ...itensNaoComprados,
    ...(itensComprados.length > 0 && itensNaoComprados.length > 0
      ? [{ _id: '__sep__', separador: true } as any]
      : []),
    ...itensComprados,
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitulo}>🛒 SmartList AI</Text>
          {user && (
            <Text style={styles.headerSubtitulo}>Olá, {user.nome.split(' ')[0]}!</Text>
          )}
        </View>
        <View style={styles.headerAcoes}>
          <TouchableOpacity onPress={onHistory} style={styles.headerBtn}>
            <Ionicons name="time-outline" size={24} color="#4CAF50" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleLogout} style={styles.headerBtn}>
            <Ionicons name="log-out-outline" size={24} color="#9E9E9E" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Contador */}
      {contagem.total > 0 && (
        <View style={styles.contadorContainer}>
          <View style={styles.contador}>
            <Text style={styles.contadorNumero}>{contagem.total - contagem.comprados}</Text>
            <Text style={styles.contadorLabel}>restantes</Text>
          </View>
          <View style={styles.progressoContainer}>
            <View
              style={[
                styles.progressoBarra,
                {
                  width: `${contagem.total > 0 ? (contagem.comprados / contagem.total) * 100 : 0}%`,
                },
              ]}
            />
          </View>
          <View style={styles.contador}>
            <Text style={[styles.contadorNumero, { color: '#4CAF50' }]}>{contagem.comprados}</Text>
            <Text style={styles.contadorLabel}>comprados</Text>
          </View>
        </View>
      )}

      {/* Lista */}
      <FlatList
        data={dataComSeparador}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => {
          if ((item as any).separador) {
            return (
              <View style={styles.secaoCompradosHeader}>
                <Text style={styles.secaoCompradosTexto}>
                  Comprados ({itensComprados.length})
                </Text>
              </View>
            );
          }
          return renderItem({ item });
        }}
        ItemSeparatorComponent={renderSeparador}
        ListEmptyComponent={!isLoading ? renderEmpty : null}
        contentContainerStyle={[
          styles.listContent,
          itens.length === 0 && styles.listContentEmpty,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={['#4CAF50']}
            tintColor="#4CAF50"
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 24 }]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>

      {/* Modal para adicionar item */}
      <AddItemModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={handleAdicionarItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitulo: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  headerSubtitulo: {
    fontSize: 13,
    color: '#9E9E9E',
    marginTop: 2,
  },
  headerAcoes: {
    flexDirection: 'row',
    gap: 4,
  },
  headerBtn: {
    padding: 8,
  },
  contadorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    gap: 12,
  },
  contador: {
    alignItems: 'center',
  },
  contadorNumero: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A1A',
  },
  contadorLabel: {
    fontSize: 11,
    color: '#9E9E9E',
  },
  progressoContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressoBarra: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  listContent: {
    paddingTop: 12,
    paddingBottom: 100,
  },
  listContentEmpty: {
    flex: 1,
  },
  separador: {
    height: 0,
  },
  secaoCompradosHeader: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  secaoCompradosTexto: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9E9E9E',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  emptyTitulo: {
    fontSize: 20,
    fontWeight: '700',
    color: '#9E9E9E',
    marginTop: 16,
  },
  emptySubtitulo: {
    fontSize: 14,
    color: '#BDBDBD',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  fab: {
    position: 'absolute',
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
});
