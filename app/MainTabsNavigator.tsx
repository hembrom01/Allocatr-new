import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { Stack } from 'expo-router';
import React from 'react';
import { TouchableOpacity } from 'react-native';

function HamburgerMenu() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  return (
    <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())} style={{ marginLeft: 16 }} accessibilityLabel="Open menu">
      <Ionicons name="menu" size={28} color={Colors[colorScheme ?? 'light'].tint} />
    </TouchableOpacity>
  );
}

export default function MainTabsNavigator() {
  return (
    <Stack>
      <Stack.Screen
        name="(tabs)"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
} 