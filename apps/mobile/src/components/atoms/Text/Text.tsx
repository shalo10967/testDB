import React from 'react';
import { StyleSheet, Text as RNText, TextProps as RNTextProps } from 'react-native';

type TextProps = RNTextProps & {
  variant?: 'title' | 'body' | 'caption' | 'error';
};

export function Text({ variant = 'body', style, ...props }: TextProps) {
  return <RNText style={[styles.base, styles[variant], style]} {...props} />;
}

const styles = StyleSheet.create({
  base: {
    color: '#000',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  body: {
    fontSize: 16,
  },
  caption: {
    fontSize: 12,
    color: '#666',
  },
  error: {
    fontSize: 14,
    color: '#c00',
  },
});
