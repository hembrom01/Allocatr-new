import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React, { useState } from 'react';
import { StyleProp, Text, TextInput, TextStyle, View, ViewStyle } from 'react-native';

interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  error?: string;
  disabled?: boolean;
  style?: ViewStyle;
  inputStyle?: TextStyle;
  labelPosition?: 'top' | 'left';
  containerStyle?: StyleProp<ViewStyle>;
}

export function Input({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  autoCorrect = true,
  multiline = false,
  numberOfLines = 1,
  error,
  disabled = false,
  style,
  inputStyle,
  labelPosition = 'top',
  containerStyle,
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const colorScheme = useColorScheme() ?? 'light';
  const backgroundColor = Colors[colorScheme].background;
  const textColor = Colors[colorScheme].text;
  const tintColor = Colors[colorScheme].tint;
  const iconColor = Colors[colorScheme].icon;
  const surfaceColor = Colors[colorScheme].surface;
  const accentColor = Colors[colorScheme].accent;

  const getContainerStyle = (): ViewStyle => {
    return {
      marginBottom: 16,
      ...style,
    };
  };

  const getInputContainerStyle = (): ViewStyle => {
    return {
      borderWidth: 1,
      borderColor: error ? '#FF6B6B' : isFocused ? tintColor : iconColor,
      borderRadius: 8,
      backgroundColor: disabled ? '#F5F5F5' : backgroundColor,
      paddingHorizontal: 12,
      paddingVertical: multiline ? 12 : 0,
      minHeight: multiline ? numberOfLines * 24 + 24 : 44,
      justifyContent: multiline ? 'flex-start' : 'center',
    };
  };

  const getInputStyle = (): TextStyle => {
    return {
      color: textColor,
      fontSize: 16,
      lineHeight: multiline ? 24 : 20,
      textAlignVertical: multiline ? 'top' : 'center',
      ...inputStyle,
    };
  };

  const getLabelStyle = (): TextStyle => {
    return {
      color: textColor,
      fontSize: 14,
      fontWeight: '500',
      marginBottom: 4,
    };
  };

  const getErrorStyle = (): TextStyle => {
    return {
      color: '#FF6B6B',
      fontSize: 12,
      marginTop: 4,
    };
  };

  return (
    <View
      style={[
        labelPosition === 'left'
          ? { flexDirection: 'row', alignItems: 'center', gap: 8 }
          : { flexDirection: 'column', gap: 4 },
        containerStyle,
      ]}
    >
      {label && (
        <Text
          style={[
            { fontSize: 15, color: '#5A6B5A', fontWeight: '500' },
            labelPosition === 'left' ? { marginRight: 8 } : { marginBottom: 2 },
          ]}
        >
          {label}
        </Text>
      )}
      <View style={getInputContainerStyle()}>
        <TextInput
          style={[
            {
              flex: 1,
              fontSize: 16,
              backgroundColor: 'transparent',
              borderWidth: 0,
              paddingHorizontal: 0,
              paddingVertical: 0,
            },
            getInputStyle(),
          ]}
          placeholder={placeholder}
          placeholderTextColor="#999999"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          multiline={multiline}
          numberOfLines={numberOfLines}
          editable={!disabled}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </View>
      {error && <Text style={getErrorStyle()}>{error}</Text>}
    </View>
  );
} 