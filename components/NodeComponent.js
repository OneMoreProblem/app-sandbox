import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {
  GestureDetector,
  Gesture,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  runOnJS,
} from 'react-native-reanimated';

export default function NodeComponent({
  node,
  isSelected,
  onSelect,
  connectingMode,
  deleteMode,
  isSource,
  onPositionChange,
  onDelete,
}) {
  const translateX = useSharedValue(node.position.x);
  const translateY = useSharedValue(node.position.y);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const updatePosition = (x, y) => {
    onPositionChange(node.id, { x, y });
  };

  const handlePress = () => {
    onSelect(node.id);
  };

  const pan = Gesture.Pan()
    .onStart(() => {
      startX.value = translateX.value;
      startY.value = translateY.value;
      if (!connectingMode && !deleteMode) {
        runOnJS(onSelect)(node.id);
      }
    })
    .onUpdate((e) => {
      if (!connectingMode && !deleteMode) {
        translateX.value = Math.max(0, Math.min(300, startX.value + e.translationX));
        translateY.value = Math.max(0, Math.min(500, startY.value + e.translationY));
      }
    })
    .onEnd(() => {
      if (!connectingMode && !deleteMode) {
        runOnJS(updatePosition)(translateX.value, translateY.value);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }));

  const tap = Gesture.Tap()
    .onEnd(() => {
      if (connectingMode || deleteMode) {
        runOnJS(onSelect)(node.id);
      }
    });

  const gesture = Gesture.Exclusive(tap, pan);

  const handleLongPress = () => {
    if (!connectingMode) {
      onDelete(node.id);
    }
  };

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.container, animatedStyle]}>
        <TouchableOpacity
          style={[
            styles.node,
            { backgroundColor: node.data.color },
            isSelected && styles.selectedNode,
            connectingMode && styles.connectingNode,
            deleteMode && styles.deleteNode,
            isSource && styles.sourceNode,
          ]}
          onPress={handlePress}
          onLongPress={handleLongPress}
          delayLongPress={1000}
        >
          <Text style={styles.nodeText}>{node.data.label}</Text>
          
          {/* Точки соединения */}
          <View style={[styles.connector, styles.inputConnector]} />
          <View style={[styles.connector, styles.outputConnector]} />
        </TouchableOpacity>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
  },
  node: {
    width: 100,
    height: 50,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  selectedNode: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  nodeText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
    textAlign: 'center',
  },
  connector: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#666',
  },
  inputConnector: {
    left: -5,
    top: 20,
  },
  outputConnector: {
    right: -5,
    top: 20,
  },
  connectingNode: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  sourceNode: {
    borderWidth: 3,
    borderColor: '#FF3B30',
  },
  deleteNode: {
    borderWidth: 2,
    borderColor: '#FF0000',
    opacity: 0.7,
  },
});