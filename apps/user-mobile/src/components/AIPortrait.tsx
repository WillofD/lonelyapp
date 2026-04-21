import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getPortraitPalette } from '../constants/theme';

interface Props {
  name: string;
  imageUri?: string;
  width: number;
  height: number;
  borderRadius?: number;
  isOnline?: boolean;
  isBusy?: boolean;
}

const AIPortrait = ({ name, imageUri, width, height, borderRadius = 0, isOnline, isBusy }: Props) => {
  const palette = getPortraitPalette(name);
  const initial = name.charAt(0).toUpperCase();
  const headSize = width * 0.36;

  if (imageUri) {
    return (
      <View style={{ width, height, borderRadius, overflow: 'hidden' }}>
        <Image source={{ uri: imageUri }} style={{ width, height }} resizeMode="cover" />
        {isOnline && (
          <View style={[styles.liveBadge, { backgroundColor: '#00D46A' }]}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        )}
        {isBusy && (
          <View style={[styles.liveBadge, { backgroundColor: '#FFB347' }]}>
            <Text style={styles.liveText}>BUSY</Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={{ width, height, borderRadius, overflow: 'hidden' }}>
      {/* Gradient background */}
      <LinearGradient
        colors={palette.colors}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Shoulder/body silhouette */}
      <View
        style={[
          styles.shoulders,
          {
            width: width * 1.4,
            height: height * 0.72,
            left: -width * 0.2,
            bottom: -height * 0.18,
            borderRadius: width * 0.7,
          },
        ]}
      />

      {/* Head silhouette */}
      <View
        style={[
          styles.head,
          {
            width: headSize,
            height: headSize,
            borderRadius: headSize / 2,
            top: height * 0.17,
            left: (width - headSize) / 2,
          },
        ]}
      />

      {/* Watermark initial */}
      <View style={[StyleSheet.absoluteFillObject, styles.initialContainer]}>
        <Text style={[styles.bigInitial, { fontSize: width * 0.52, color: palette.accent }]}>
          {initial}
        </Text>
      </View>

      {/* Top shimmer */}
      <LinearGradient
        colors={['rgba(255,255,255,0.22)', 'transparent']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: height * 0.4 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        pointerEvents="none"
      />

      {/* Bottom dark vignette for readability */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.35)']}
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: height * 0.45 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        pointerEvents="none"
      />

      {/* AI model badge */}
      <View style={styles.aiBadge}>
        <Text style={styles.aiBadgeText}>AI</Text>
      </View>

      {/* Status badge */}
      {isOnline && (
        <View style={[styles.liveBadge, { backgroundColor: '#00D46A' }]}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      )}
      {isBusy && (
        <View style={[styles.liveBadge, { backgroundColor: '#FFB347' }]}>
          <Text style={styles.liveText}>BUSY</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  shoulders: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  head: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  initialContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigInitial: {
    fontWeight: '900',
    opacity: 0.35,
    letterSpacing: -4,
  },
  aiBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  aiBadgeText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  liveBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fff',
    opacity: 0.9,
  },
  liveText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
});

export default AIPortrait;
