import React from 'react';
import { Input } from '../../atoms/Input';
import { Text } from '../../atoms/Text';
import { View } from 'react-native';

type FormFieldProps = {
  label?: string;
  error?: string;
} & React.ComponentProps<typeof Input>;

export function FormField({ label, error, ...inputProps }: FormFieldProps) {
  return (
    <View style={{ marginBottom: 4 }}>
      {label ? (
        <Text variant="caption" style={{ marginBottom: 4 }}>
          {label}
        </Text>
      ) : null}
      <Input {...inputProps} />
      {error ? (
        <Text variant="error" style={{ marginTop: 4 }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
