import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import {
  GestureHandlerRootView,
  GestureDetector,
  Gesture,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  runOnJS,
} from 'react-native-reanimated';
import NodeComponent from './NodeComponent';

const nodeTypes = [
  { type: 'start', label: 'Старт', color: '#28A745' },
  { type: 'vibration', label: 'Вибрация', color: '#FF6B6B' },
  { type: 'notification', label: 'Уведомление', color: '#4ECDC4' },
  { type: 'flashlight', label: 'Фонарик', color: '#FFC107' },
  { type: 'delay', label: 'Задержка', color: '#45B7D1' },
];

export default function GraphEditor({ nodes, edges, onNodesChange, onEdgesChange }) {
  const [selectedNode, setSelectedNode] = useState(null);
  const [connectingMode, setConnectingMode] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);
  const [sourceNode, setSourceNode] = useState(null);

  const addNode = (type) => {
    // Проверяем, что стартовая нода может быть только одна
    if (type === 'start' && nodes.some(node => node.type === 'start')) {
      alert('Стартовая нода уже существует!');
      return;
    }
    
    const nodeType = nodeTypes.find(nt => nt.type === type);
    const newNode = {
      id: `node_${Date.now()}`,
      type: type,
      position: { x: 100, y: 100 },
      data: {
        label: nodeType.label,
        color: nodeType.color,
      },
    };
    onNodesChange([...nodes, newNode]);
  };

  const updateNodePosition = (nodeId, position) => {
    const updatedNodes = nodes.map(node =>
      node.id === nodeId ? { ...node, position } : node
    );
    onNodesChange(updatedNodes);
  };

  const connectNodes = (sourceId, targetId) => {
    if (sourceId === targetId) return;
    
    const edgeExists = edges.some(
      edge => edge.source === sourceId && edge.target === targetId
    );
    
    if (!edgeExists) {
      const newEdge = {
        id: `edge_${Date.now()}`,
        source: sourceId,
        target: targetId,
      };
      onEdgesChange([...edges, newEdge]);
    }
  };

  const handleNodeClick = (nodeId) => {
    if (connectingMode) {
      if (!sourceNode) {
        setSourceNode(nodeId);
      } else if (sourceNode !== nodeId) {
        connectNodes(sourceNode, nodeId);
        setSourceNode(null);
        setConnectingMode(false);
      }
    } else if (deleteMode) {
      deleteNode(nodeId);
      setDeleteMode(false);
    } else {
      setSelectedNode(nodeId);
    }
  };

  const toggleConnectingMode = () => {
    setConnectingMode(!connectingMode);
    setDeleteMode(false);
    setSourceNode(null);
  };

  const toggleDeleteMode = () => {
    setDeleteMode(!deleteMode);
    setConnectingMode(false);
    setSourceNode(null);
  };

  const deleteNode = (nodeId) => {
    const updatedNodes = nodes.filter(node => node.id !== nodeId);
    const updatedEdges = edges.filter(
      edge => edge.source !== nodeId && edge.target !== nodeId
    );
    onNodesChange(updatedNodes);
    onEdgesChange(updatedEdges);
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.palette}>
        <Text style={styles.paletteTitle}>Добавить ноду:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {nodeTypes.map((nodeType) => (
            <TouchableOpacity
              key={nodeType.type}
              style={[styles.paletteButton, { backgroundColor: nodeType.color }]}
              onPress={() => addNode(nodeType.type)}
            >
              <Text style={styles.paletteButtonText}>{nodeType.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        
        <TouchableOpacity
          style={[styles.connectButton, connectingMode && styles.connectButtonActive]}
          onPress={toggleConnectingMode}
        >
          <Text style={styles.connectButtonText}>
            {connectingMode ? 'Отменить соединение' : 'Соединить ноды'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.deleteButton, deleteMode && styles.deleteButtonActive]}
          onPress={toggleDeleteMode}
        >
          <Text style={styles.deleteButtonText}>
            {deleteMode ? 'Отменить удаление' : 'Удалить ноду'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.canvas}>
        {nodes.map((node) => (
          <NodeComponent
            key={node.id}
            node={node}
            isSelected={selectedNode === node.id}
            onSelect={handleNodeClick}
            connectingMode={connectingMode}
            deleteMode={deleteMode}
            isSource={sourceNode === node.id}
            onPositionChange={updateNodePosition}
            onDelete={deleteNode}
          />
        ))}
        
        {/* Рисуем связи */}
        <Svg style={styles.edgesContainer}>
          {edges.map((edge) => {
            const sourceNode = nodes.find(n => n.id === edge.source);
            const targetNode = nodes.find(n => n.id === edge.target);
            
            if (!sourceNode || !targetNode) return null;
            
            const startX = sourceNode.position.x + 50;
            const startY = sourceNode.position.y + 25;
            const endX = targetNode.position.x + 50;
            const endY = targetNode.position.y + 25;
            
            return (
              <Line
                key={edge.id}
                x1={startX}
                y1={startY}
                x2={endX}
                y2={endY}
                stroke="#666"
                strokeWidth="2"
              />
            );
          })}
        </Svg>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  palette: {
    backgroundColor: '#fff',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  paletteTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  paletteButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  paletteButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  canvas: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    position: 'relative',
  },
  edgesContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  connectButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
    marginTop: 10,
  },
  connectButtonActive: {
    backgroundColor: '#FF3B30',
  },
  connectButtonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
    marginTop: 5,
  },
  deleteButtonActive: {
    backgroundColor: '#8B0000',
  },
  deleteButtonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});