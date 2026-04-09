import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Colors, FontSize } from '../constants/theme';

type Props = {
  consumed: number;
  goal: number;
  size?: number;
};

export default function CalorieRing({ consumed, goal, size = 200 }: Props) {
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const progress = goal > 0 ? Math.min(consumed / goal, 1.5) : 0;
  const dashOffset = circumference - circumference * Math.min(progress, 1);
  const remaining = goal - consumed;
  const ratio = goal > 0 ? consumed / goal : 0;

  let strokeColor = Colors.accent;
  if (ratio >= 1) strokeColor = Colors.danger;
  else if (ratio >= 0.8) strokeColor = Colors.warning;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={Colors.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      <View style={styles.textContainer}>
        <Text style={[styles.value, remaining < 0 && { color: Colors.danger }]}>
          {Math.abs(Math.round(remaining))}
        </Text>
        <Text style={styles.label}>
          {remaining >= 0 ? 'remaining' : 'over'}
        </Text>
        <Text style={styles.subtext}>
          {Math.round(consumed)} / {Math.round(goal)} kcal
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    position: 'absolute',
    alignItems: 'center',
  },
  value: {
    fontSize: FontSize.title,
    fontWeight: '700',
    color: Colors.text,
  },
  label: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  subtext: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 4,
  },
});
