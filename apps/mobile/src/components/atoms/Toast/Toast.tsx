import React, { useEffect } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

type ToastProps = {
  message: string;
  type: 'success' | 'error';
  onHide: () => void;
  duration?: number;
};

export function Toast({ message, type, onHide, duration = 2500 }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onHide, duration);
    return () => clearTimeout(t);
  }, [onHide, duration]);

  const toastContent = (
    <View style={[styles.container, type === 'success' ? styles.success : styles.error]}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      supportedOrientations={['portrait', 'landscape']}
    >
      <View style={styles.overlay} pointerEvents="box-none">
        {toastContent}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
    paddingTop: 56,
    paddingHorizontal: 20,
    backgroundColor: 'transparent',
  },
  container: {
    padding: 14,
    borderRadius: 8,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  success: {
    backgroundColor: '#2e7d32',
  },
  error: {
    backgroundColor: '#c62828',
  },
  text: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
  },
});
