// Apex UI primitives ported to React Native. Match the prototype visuals.

import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  type ViewStyle,
  type TextStyle,
  type StyleProp,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme } from '@/theme';
import { TYPE } from '@/tokens';

// ── Type primitives ────────────────────────────────────────────────────

type TextProps = {
  children: React.ReactNode;
  size?: number;
  weight?: '400' | '500' | '600' | '700' | '800';
  color?: string;
  style?: StyleProp<TextStyle>;
};

export function H({ children, size = 28, weight = '700', color, style }: TextProps) {
  const t = useTheme();
  return (
    <Text style={[
      {
        fontFamily: TYPE.display,
        fontSize: size,
        fontWeight: weight,
        lineHeight: Math.round(size * 0.95),
        letterSpacing: size > 24 ? -size * 0.035 : -size * 0.02,
        color: color ?? t.pal.t0,
      },
      style,
    ]}>{children}</Text>
  );
}

export function Num({ children, size = 54, weight = '500', color, style }: TextProps) {
  const t = useTheme();
  return (
    <Text style={[
      {
        fontFamily: TYPE.mono,
        fontSize: size,
        fontWeight: weight,
        lineHeight: size,
        letterSpacing: -size * 0.04,
        color: color ?? t.pal.t0,
      },
      style,
    ]}>{children}</Text>
  );
}

export function Eyebrow({ children, color, style }: Omit<TextProps, 'size' | 'weight'>) {
  const t = useTheme();
  return (
    <Text style={[
      {
        fontFamily: TYPE.mono,
        fontSize: 10,
        letterSpacing: 1.6,
        textTransform: 'uppercase',
        fontWeight: '500',
        color: color ?? t.pal.t1,
      },
      style,
    ]}>{children}</Text>
  );
}

export function Sub({ children, size = 13, color, style }: TextProps) {
  const t = useTheme();
  return (
    <Text style={[
      {
        fontFamily: TYPE.sans,
        fontSize: size,
        color: color ?? t.pal.t1,
        lineHeight: Math.round(size * 1.35),
      },
      style,
    ]}>{children}</Text>
  );
}

// ── Card ───────────────────────────────────────────────────────────────

type CardProps = {
  children: React.ReactNode;
  accent?: string;
  pad?: number;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
};

export function Card({ children, accent, pad, style, onPress }: CardProps) {
  const t = useTheme();
  const cardStyle: ViewStyle = {
    backgroundColor: t.pal.bg2,
    borderWidth: 1,
    borderColor: accent ? `${accent}55` : t.pal.border,
    borderRadius: t.d.card,
    padding: pad ?? t.d.pad,
    overflow: 'hidden',
    position: 'relative',
  };
  const inner = (
    <>
      {accent && (
        <View style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 2,
          backgroundColor: accent, opacity: 0.9,
        }} />
      )}
      {children}
    </>
  );
  if (onPress) {
    return <Pressable onPress={onPress} style={cardStyle}>{inner}</Pressable>;
  }
  return <View style={[cardStyle, style]}>{inner}</View>;
}

// ── Chip ───────────────────────────────────────────────────────────────

type ChipProps = {
  children: React.ReactNode;
  color?: string;
  filled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Chip({ children, color, filled, style }: ChipProps) {
  const t = useTheme();
  const c = color ?? t.pal.accent;
  return (
    <View style={[
      {
        backgroundColor: filled ? c : `${c}1A`,
        borderWidth: filled ? 0 : 1,
        borderColor: `${c}33`,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 6,
        alignSelf: 'flex-start',
      },
      style,
    ]}>
      <Text style={{
        fontFamily: TYPE.mono,
        fontSize: 10,
        letterSpacing: 0.8,
        textTransform: 'uppercase',
        color: filled ? '#000' : c,
        fontWeight: '600',
      }}>{children}</Text>
    </View>
  );
}

// ── Button ─────────────────────────────────────────────────────────────

type BtnProps = {
  children: React.ReactNode;
  onPress: () => void;
  variant?: 'primary' | 'ghost' | 'subtle' | 'danger';
  small?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Btn({ children, onPress, variant = 'primary', small, disabled, style }: BtnProps) {
  const t = useTheme();
  const variantStyle = {
    primary: { bg: t.pal.accent, color: '#000', border: 'transparent' },
    ghost: { bg: 'transparent', color: t.pal.t0, border: t.pal.border },
    subtle: { bg: t.pal.bg2, color: t.pal.t0, border: t.pal.border },
    danger: { bg: `${t.pal.alert}18`, color: t.pal.alert, border: `${t.pal.alert}33` },
  }[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          backgroundColor: variantStyle.bg,
          borderColor: variantStyle.border,
          borderWidth: 1,
          borderRadius: small ? 10 : 12,
          paddingVertical: small ? 8 : 14,
          paddingHorizontal: small ? 14 : 18,
          opacity: disabled ? 0.4 : pressed ? 0.85 : 1,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <Text style={{
        color: variantStyle.color,
        fontSize: small ? 13 : 15,
        fontWeight: '600',
        letterSpacing: -0.15,
        fontFamily: TYPE.sans,
      }}>{children}</Text>
    </Pressable>
  );
}

// ── Bar (progress) ─────────────────────────────────────────────────────

type BarProps = {
  value: number;
  max: number;
  color: string;
  height?: number;
  showTarget?: boolean;
  target?: number;
};

export function Bar({ value, max, color, height = 4, showTarget, target }: BarProps) {
  const t = useTheme();
  const pct = Math.min(100, (value / max) * 100);
  return (
    <View style={{ height, backgroundColor: t.pal.bg3, borderRadius: 999, position: 'relative', overflow: 'visible' }}>
      <View style={{
        position: 'absolute', left: 0, top: 0, bottom: 0,
        width: `${pct}%`, backgroundColor: color, borderRadius: 999,
      }} />
      {showTarget && target != null && (
        <View style={{
          position: 'absolute',
          left: `${(target / max) * 100}%`,
          top: -3, bottom: -3, width: 2,
          backgroundColor: t.pal.t1, opacity: 0.7,
        }} />
      )}
    </View>
  );
}

// ── Ring (readiness) ───────────────────────────────────────────────────

type RingProps = {
  value: number;
  size?: number;
  stroke?: number;
  color: string;
  bg?: string;
  label?: string;
};

export function Ring({ value, size = 120, stroke = 8, color, bg, label }: RingProps) {
  const t = useTheme();
  const r = (size - stroke) / 2;
  const c = Math.PI * 2 * r;
  const dash = (value / 100) * c;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={bg ?? t.pal.border} strokeWidth={stroke} />
        <Circle cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={`${dash} ${c}`} strokeLinecap="round" />
      </Svg>
      <View style={[StyleSheet.absoluteFillObject, { alignItems: 'center', justifyContent: 'center' }]}>
        <Num size={size * 0.34} color={color}>{value}</Num>
        {label && <Eyebrow style={{ marginTop: 4 }}>{label}</Eyebrow>}
      </View>
    </View>
  );
}

// ── Sparkline ──────────────────────────────────────────────────────────

type SparkProps = {
  data: number[];
  color: string;
  height?: number;
  filled?: boolean;
};

export function Spark({ data, color, height = 36, filled }: SparkProps) {
  if (data.length < 2) return null;
  const w = 200;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * w,
    height - ((v - min) / range) * (height - 4) - 2,
  ]);
  const path = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const areaPath = `${path} L${w},${height} L0,${height} Z`;
  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none">
      {filled && <Path d={areaPath} fill={color} opacity={0.14} />}
      <Path d={path} fill="none" stroke={color} strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
