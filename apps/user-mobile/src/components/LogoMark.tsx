import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient as SvgGradient, Stop, Circle } from 'react-native-svg';
import { COLORS } from '../constants/theme';

interface Props {
  size?: number;
  showText?: boolean;
  textColor?: string;
  horizontal?: boolean;
}

const LogoMark = ({ size = 44, showText = true, textColor = COLORS.textPrimary, horizontal = true }: Props) => {
  return (
    <View style={[styles.container, horizontal ? styles.row : styles.column]}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Defs>
          <SvgGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FF8FA3" />
            <Stop offset="1" stopColor="#C83E95" />
          </SvgGradient>
        </Defs>
        <Circle cx="24" cy="24" r="23" fill="url(#logoGrad)" />
        <Path
          d="M24 34.5C23 33.5 11 25.8 11 18.2C11 14.9 13.8 12.2 17.2 12.2C19.5 12.2 21.5 13.4 22.8 15.3C23.3 16.1 23.6 17 23.7 17.9C23.8 18 23.9 18 24 18C24.1 18 24.2 18 24.3 17.9C24.4 17 24.7 16.1 25.2 15.3C26.5 13.4 28.5 12.2 30.8 12.2C34.2 12.2 37 14.9 37 18.2C37 25.8 25 33.5 24 34.5Z"
          fill="white"
          opacity="0.92"
        />
        <Circle cx="35.5" cy="12" r="2.2" fill="white" opacity="0.65" />
        <Circle cx="39" cy="17.5" r="1.4" fill="white" opacity="0.45" />
        <Circle cx="32" cy="9" r="1.1" fill="white" opacity="0.35" />
      </Svg>
      {showText && (
        <View style={horizontal ? styles.textRow : styles.textCol}>
          <Text style={[styles.brand, { color: textColor, fontSize: size * 0.46 }]}>
            Lonely<Text style={styles.accent}>App</Text>
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {},
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  column: { alignItems: 'center', gap: 8 },
  textRow: {},
  textCol: { alignItems: 'center' },
  brand: { fontWeight: '800', letterSpacing: -0.8 },
  accent: { color: COLORS.primary },
});

export default LogoMark;
