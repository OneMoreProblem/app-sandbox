import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, NativeModules } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import GraphEditor from './components/GraphEditor';

const { FlashlightModule } = NativeModules;

// Настройка уведомлений
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [isExecuting, setIsExecuting] = useState(false);

  const executeGraph = useCallback(async () => {
    const startNode = nodes.find(node => node.type === 'start');
    if (!startNode) {
      Alert.alert('Нет стартовой ноды', 'Добавьте ноду "Старт" для выполнения');
      return;
    }

    setIsExecuting(true);
    
    try {
      const completed = new Set();
      const pending = new Map(); // Ноды ожидающие выполнения
      
      await executeNodeWithWait(startNode, completed, pending);
    } catch (error) {
      Alert.alert('Ошибка', error.message);
    } finally {
      setIsExecuting(false);
    }
  }, [nodes, edges]);

  const executeNodeWithWait = async (node, completed, pending) => {
    if (completed.has(node.id)) return;
    
    // Проверяем, что все входящие ноды завершены
    const incomingEdges = edges.filter(e => e.target === node.id);
    const allInputsCompleted = incomingEdges.every(e => completed.has(e.source));
    
    if (!allInputsCompleted && incomingEdges.length > 0) {
      // Откладываем выполнение
      if (!pending.has(node.id)) {
        pending.set(node.id, node);
      }
      return;
    }
    
    console.log(`Выполняем ноду: ${node.data.label}`);
    
    switch (node.type) {
      case 'start':
        break;
      case 'vibration':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
      case 'notification':
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Уведомление',
            body: 'Нода выполнена!',
          },
          trigger: null,
        });
        break;
      case 'flashlight':
        try {
          await FlashlightModule.setTorchMode(true);
          await new Promise(resolve => setTimeout(resolve, 1000));
          await FlashlightModule.setTorchMode(false);
        } catch (error) {
          console.log('Ошибка фонарика:', error);
        }
        break;
      case 'delay':
        await new Promise(resolve => setTimeout(resolve, 1000));
        break;
    }
    
    completed.add(node.id);
    pending.delete(node.id);
    
    // Запускаем следующие ноды
    const nextEdges = edges.filter(edge => edge.source === node.id);
    const nextNodes = nextEdges.map(edge => nodes.find(n => n.id === edge.target)).filter(Boolean);
    
    await Promise.all(nextNodes.map(nextNode => executeNodeWithWait(nextNode, completed, pending)));
    
    // Проверяем отложенные ноды
    for (const [pendingId, pendingNode] of pending) {
      const pendingIncoming = edges.filter(e => e.target === pendingId);
      if (pendingIncoming.every(e => completed.has(e.source))) {
        await executeNodeWithWait(pendingNode, completed, pending);
      }
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Граф Действий</Text>
        <TouchableOpacity 
          style={[styles.playButton, isExecuting && styles.playButtonDisabled]}
          onPress={executeGraph}
          disabled={isExecuting}
        >
          <Text style={styles.playButtonText}>
            {isExecuting ? 'Выполняется...' : 'Запустить'}
          </Text>
        </TouchableOpacity>
      </View>
      
      <GraphEditor 
        nodes={nodes}
        edges={edges}
        onNodesChange={setNodes}
        onEdgesChange={setEdges}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  playButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  playButtonDisabled: {
    backgroundColor: '#ccc',
  },
  playButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});