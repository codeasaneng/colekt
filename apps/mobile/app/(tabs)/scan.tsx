import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Colors } from '../../constants/Colors';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(false);
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);

  const handleCapture = async () => {
    if (!cameraRef.current) return;
    setIsScanning(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.5 });

      if (!photo?.base64) throw new Error('Failed to capture image.');

      const apiKey = process.env.EXPO_PUBLIC_GOOGLE_VISION_API_KEY;
      if (!apiKey) {
        setTimeout(() => {
          setIsScanning(false);
          router.push({ pathname: '/add-card', params: { name: 'Charizard Holographic', set: 'Base Set' } });
        }, 1500);
        return;
      }

      const response = await fetch(
        `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requests: [{ image: { content: photo.base64 }, features: [{ type: 'TEXT_DETECTION' }] }],
          }),
        }
      );

      const result = await response.json();
      if (result.error) throw new Error(result.error.message);

      const textAnnotations = result.responses?.[0]?.textAnnotations;
      const detectedText = textAnnotations?.[0]?.description || '';
      const words = detectedText.split('\n').filter(Boolean);
      const predictedName = words[0] || 'Unknown Card';
      const predictedSet = words[1] || 'Unknown Set';

      setIsScanning(false);
      router.push({ pathname: '/add-card', params: { name: predictedName, set: predictedSet } });
    } catch (error: any) {
      Alert.alert('Scan Failed', error.message || 'Could not analyze the image.');
      setIsScanning(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <FontAwesome5 name="camera" size={48} color={Colors.textTertiary} style={{ marginBottom: 24 }} />
        <Text style={styles.title}>Camera Access Required</Text>
        <Text style={styles.subtitle}>
          We need camera access to scan cards with AI.{'\n'}
          On the simulator, tap Demo Scan below.
        </Text>
        <TouchableOpacity style={styles.actionButton} onPress={requestPermission}>
          <Text style={styles.actionButtonText}>Grant Camera Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.demoButton]}
          onPress={() =>
            router.push({ pathname: '/add-card', params: { name: 'Charizard Holographic', set: 'Base Set' } })
          }
        >
          <FontAwesome5 name="magic" size={14} color={Colors.primary} style={{ marginRight: 8 }} />
          <Text style={[styles.actionButtonText, { color: Colors.primary }]}>Demo Scan</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.cameraContainer}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFillObject} facing="back">
        <View style={styles.overlay}>
          <Text style={styles.hint}>Position the card inside the frame</Text>
          <View style={styles.scanFrame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
            {isScanning && (
              <View style={styles.scanningOverlay}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.scanningText}>Analysing card...</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.captureButton, isScanning && styles.captureButtonDisabled]}
            onPress={handleCapture}
            disabled={isScanning}
          >
            <View style={styles.captureInner} />
          </TouchableOpacity>
          <Text style={styles.captureHint}>Tap to scan</Text>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraContainer: { flex: 1, backgroundColor: 'black' },
  title: { fontSize: 22, fontWeight: 'bold', color: Colors.textPrimary, marginBottom: 12, textAlign: 'center' },
  subtitle: { fontSize: 15, color: Colors.textSecondary, marginBottom: 32, textAlign: 'center', lineHeight: 22 },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
    width: '100%',
  },
  demoButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  actionButtonText: { color: 'white', fontSize: 15, fontWeight: 'bold' },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
  },
  hint: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 24 },
  scanFrame: {
    width: '78%',
    aspectRatio: 2.5 / 3.5,
    backgroundColor: 'transparent',
    position: 'relative',
  },
  corner: { position: 'absolute', width: 36, height: 36, borderColor: Colors.primary },
  topLeft: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 4 },
  topRight: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 4 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 4 },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 4 },
  controls: { position: 'absolute', bottom: 48, left: 0, right: 0, alignItems: 'center' },
  captureButton: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
  },
  captureButtonDisabled: { opacity: 0.4 },
  captureInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: 'white' },
  captureHint: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 8 },
  scanningOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  scanningText: { color: 'white', marginTop: 12, fontWeight: 'bold', fontSize: 14 },
});
