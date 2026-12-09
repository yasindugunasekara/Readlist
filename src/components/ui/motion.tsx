import React, { PropsWithChildren, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from 'react-native';

/**
 * Small motion kit on React Native's Animated API with the native driver,
 * so animations run on the UI thread (smooth even while JS is busy) and work
 * the same in the CLI build and in Expo Go. All motion is skipped when the
 * user turned on "Reduce motion" in the OS settings.
 */

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then(value => mounted && setReduced(value))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.(
      'reduceMotionChanged',
      setReduced,
    );
    return () => {
      mounted = false;
      sub?.remove();
    };
  }, []);
  return reduced;
}

const SPRING = { useNativeDriver: true, speed: 40, bounciness: 6 } as const;

interface PressableScaleProps extends PressableProps {
  /** Scale while the finger is down. */
  pressedScale?: number;
  /** Style of the outer animated wrapper (layout: margins, flex). */
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * A Pressable that springs down slightly while pressed, like native iOS and
 * Material buttons. Visual styles go on `style` as usual.
 */
export function PressableScale({
  pressedScale = 0.97,
  containerStyle,
  onPressIn,
  onPressOut,
  disabled,
  ...rest
}: PressableScaleProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const reduced = useReducedMotion();

  const springTo = (toValue: number) => {
    if (!reduced) {
      Animated.spring(scale, { toValue, ...SPRING }).start();
    }
  };

  return (
    <Animated.View style={[containerStyle, { transform: [{ scale }] }]}>
      <Pressable
        {...rest}
        disabled={disabled}
        onPressIn={e => {
          springTo(pressedScale);
          onPressIn?.(e);
        }}
        onPressOut={e => {
          springTo(1);
          onPressOut?.(e);
        }}
      />
    </Animated.View>
  );
}

interface FadeInProps {
  /** Position in a list: items appear one after another (capped). */
  index?: number;
  style?: StyleProp<ViewStyle>;
}

/** Fades and lifts its children in once, when first mounted. */
export function FadeIn({
  index = 0,
  style,
  children,
}: PropsWithChildren<FadeInProps>) {
  const progress = useRef(new Animated.Value(0)).current;
  const reduced = useReducedMotion();

  useEffect(() => {
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: reduced ? 0 : 320,
      delay: reduced ? 0 : Math.min(index, 6) * 45,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [progress, index, reduced]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [14, 0],
  });

  return (
    <Animated.View
      style={[style, { opacity: progress, transform: [{ translateY }] }]}
    >
      {children}
    </Animated.View>
  );
}

/**
 * Returns a scale value that "pops" (1 -> 1.3 -> 1) each time `active`
 * turns true, e.g. when a heart becomes a saved favourite.
 */
export function usePop(active: boolean): Animated.Value {
  const scale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!active || reduced) {
      return;
    }
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.3,
        duration: 110,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 14,
        bounciness: 12,
      }),
    ]).start();
  }, [active, reduced, scale]);

  return scale;
}
