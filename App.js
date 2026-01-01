import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { Canvas, Rect, Skia, Group, SkMatrix } from "@shopify/react-native-skia";

const skiaMatrixTo4x4 = (m) => {
  "worklet";
  const v = m.get();

  const m11 = v[0];
  const m12 = v[1];
  const m13 = v[2];

  const m21 = v[3];
  const m22 = v[4];
  const m23 = v[5];

  const m31 = v[6];
  const m32 = v[7];
  const m33 = v[8];

  // React Native requires column-major 4×4 matrix
  return [m11, m21, 0, m31, m12, m22, 0, m32, 0, 0, 1, 0, m13, m23, 0, m33];
};

export default function App() {
  const matrix = useSharedValue(Skia.Matrix());
  const pivot = useSharedValue(Skia.Matrix());

  const pan = Gesture.Pan()
    .onBegin(() => {
      pivot.value = matrix.value;
    })
    .onUpdate((e) => {
      const m = Skia.Matrix(pivot.value.get());
      m.translate(e.translationX, e.translationY);
      matrix.value = m;
    })

  const gesture = Gesture.Simultaneous(pan);

  const style = useAnimatedStyle(() => ({
    flex: 1,
    position: "absolute",
    width: 100,
    height: 100,
    borderWidth: 2,
    borderColor: "yellow",
    transform: [
      {
        matrix: skiaMatrixTo4x4(matrix.value),
      },
    ],
  }));

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Canvas style={{ flex: 1, backgroundColor: "cyan" }}>
        <Group matrix={matrix}>
          <Rect width={100} height={100} />
        </Group>
      </Canvas>
      <GestureDetector gesture={gesture}>
        <Animated.View style={style}></Animated.View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}
