import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  PanResponder,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CheckboxAnimated } from './CheckboxAnimated';
import { Item } from '../types';

interface ItemCardProps {
  item: Item;
  onToggleComprado: (itemId: string, comprado: boolean) => void;
  onRemover: (itemId: string) => void;
  onEditarQuantidade: (itemId: string, quantidade: number) => void;
}

const SWIPE_THRESHOLD = -80;
const DELETE_TRIGGER = -140;

export function ItemCard({ item, onToggleComprado, onRemover, onEditarQuantidade }: ItemCardProps) {
  const translateX = useRef(new Animated.Value(0)).current;
  const deleteOpacity = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, { dx, dy }) =>
        Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10,
      onPanResponderMove: (_, { dx }) => {
        if (dx < 0) {
          translateX.setValue(Math.max(dx, DELETE_TRIGGER - 20));
          deleteOpacity.setValue(Math.min(Math.abs(dx) / 100, 1));
        }
      },
      onPanResponderRelease: (_, { dx }) => {
        if (dx < DELETE_TRIGGER) {
          // Swipe suficientemente longo → confirma remoção
          Alert.alert(
            'Remover Item',
            `Remover "${item.nome}" da lista?`,
            [
              {
                text: 'Cancelar',
                onPress: () => resetPosition(),
                style: 'cancel',
              },
              {
                text: 'Remover',
                onPress: () => {
                  Animated.timing(translateX, {
                    toValue: -500,
                    duration: 250,
                    useNativeDriver: true,
                  }).start(() => onRemover(item._id));
                },
                style: 'destructive',
              },
            ]
          );
        } else if (dx < SWIPE_THRESHOLD) {
          // Swipe médio → mantém revelado o botão delete
          Animated.spring(translateX, {
            toValue: SWIPE_THRESHOLD,
            useNativeDriver: true,
            tension: 100,
          }).start();
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  function resetPosition() {
    Animated.spring(translateX, {
      toValue: 0,
      useNativeDriver: true,
      tension: 100,
    }).start();
    Animated.timing(deleteOpacity, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }

  const handleEditarQuantidade = () => {
    Alert.prompt(
      'Editar Quantidade',
      `Quantidade de "${item.nome}":`,
      (text) => {
        const qtd = parseFloat(text);
        if (!isNaN(qtd) && qtd > 0) {
          onEditarQuantidade(item._id, qtd);
        }
      },
      'plain-text',
      String(item.quantidade)
    );
  };

  return (
    <View style={styles.container}>
      {/* Área de delete (revelada pelo swipe) */}
      <Animated.View style={[styles.deleteArea, { opacity: deleteOpacity }]}>
        <TouchableOpacity onPress={() => onRemover(item._id)} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </Animated.View>

      {/* Card principal */}
      <Animated.View
        style={[styles.card, item.comprado && styles.cardComprado, { transform: [{ translateX }] }]}
        {...panResponder.panHandlers}
      >
        <CheckboxAnimated
          checked={item.comprado}
          onToggle={() => onToggleComprado(item._id, !item.comprado)}
          style={styles.checkbox}
        />

        <View style={styles.content}>
          <Text style={[styles.nome, item.comprado && styles.nomeComprado]} numberOfLines={1}>
            {item.nome}
          </Text>
          {item.unidade && (
            <Text style={styles.unidade}>{item.unidade}</Text>
          )}
        </View>

        <TouchableOpacity onPress={handleEditarQuantidade} style={styles.quantidadeContainer}>
          <Text style={[styles.quantidade, item.comprado && styles.quantidadeComprado]}>
            {item.quantidade % 1 === 0 ? item.quantidade : item.quantidade.toFixed(1)}
            {item.unidade ? ` ${item.unidade}` : 'x'}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  deleteArea: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 80,
    backgroundColor: '#F44336',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButton: {
    padding: 8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  cardComprado: {
    backgroundColor: '#F5F5F5',
  },
  checkbox: {
    marginRight: 14,
  },
  content: {
    flex: 1,
  },
  nome: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1A1A1A',
    textTransform: 'capitalize',
  },
  nomeComprado: {
    textDecorationLine: 'line-through',
    color: '#9E9E9E',
  },
  unidade: {
    fontSize: 12,
    color: '#9E9E9E',
    marginTop: 2,
  },
  quantidadeContainer: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
  },
  quantidade: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
  },
  quantidadeComprado: {
    color: '#BDBDBD',
  },
});
