
import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Text,
  View,
  StyleSheet,
} from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export default function LoadingOverlay({
  visible,
  message = 'Please wait...',
}: LoadingOverlayProps) {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <ActivityIndicator size="large" color={Colors.green} />
          <Text style={styles.text}>{message}</Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(23, 23, 23, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: Colors.card,
    padding: Spacing.lg,
    borderRadius: Radius.card,
    alignItems: 'center',
    minWidth: 160,
  },
  text: {
    color: Colors.text,
    fontFamily: Fonts.regular,
    marginTop: Spacing.md,
    fontSize: 14,
  },
});
