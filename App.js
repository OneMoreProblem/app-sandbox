import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDecay,
} from "react-native-reanimated";
import { Dimensions } from "react-native";

export default function App() {
  const { width, height } = Dimensions.get('window');
  const maxX = width - 100;
  const maxY = height - 100;
  
  const translateX = useSharedValue(50);
  const translateY = useSharedValue(50);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const pan = Gesture.Pan()
    .onStart(() => {
      startX.value = translateX.value;
      startY.value = translateY.value;
    })
    .onUpdate((e) => {
      translateX.value = Math.max(0, Math.min(maxX, startX.value + e.translationX));
      translateY.value = Math.max(0, Math.min(maxY, startY.value + e.translationY));
    })
    .onEnd((e) => {
      translateX.value = withDecay({ 
        velocity: e.velocityX,
        clamp: [0, maxX]
      });
      translateY.value = withDecay({ 
        velocity: e.velocityY,
        clamp: [0, maxY]
      });
    })

  const gesture = Gesture.Simultaneous(pan);

  const style = useAnimatedStyle(() => ({
    position: "absolute",
    left: translateX.value,
    top: translateY.value,
    width: 100,
    height: 100,
    backgroundColor: "red",
  }));

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "cyan" }}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={style} />
      </GestureDetector>
    </GestureHandlerRootView>
  );
}
