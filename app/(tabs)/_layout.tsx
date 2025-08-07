import { Ionicons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { Tabs } from 'expo-router';
import React from 'react';
import { TouchableOpacity } from 'react-native';

import { HapticTab } from '@/components/HapticTab';
import TabBarBackground from '@/components/ui/TabBarBackground';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

function HamburgerMenu() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  return (
    <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())} style={{ marginLeft: 16 }} accessibilityLabel="Open menu">
      <Ionicons name="menu" size={28} color={Colors[colorScheme ?? 'light'].tint} />
    </TouchableOpacity>
  );
}

function TabBarIcon(props: {
  name: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
  focused?: boolean;
}) {
  const colorScheme = useColorScheme();
  return <Ionicons size={props.focused ? 32 : 28} style={{ marginBottom: -3 }} color={props.focused ? Colors[colorScheme ?? 'light'].tint : props.color} name={props.name} />;
}

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: {
          backgroundColor: Colors[colorScheme ?? 'light'].surface,
          borderTopColor: Colors[colorScheme ?? 'light'].border,
        },
      }}
    >
      <Tabs.Screen
        name="tracker"
        options={{
          headerShown: true,
          headerTitle: 'Time Tracker',
          headerLeft: () => <HamburgerMenu />, 
          tabBarIcon: ({ color, focused }) => <TabBarIcon name="timer" color={color} focused={focused} />, 
        }}
      />
      <Tabs.Screen
        name="timeline"
        options={{
          headerShown: true,
          headerTitle: 'Timeline',
          headerLeft: () => <HamburgerMenu />, 
          tabBarIcon: ({ color, focused }) => <TabBarIcon name="calendar" color={color} focused={focused} />, 
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          headerShown: true,
          headerTitle: 'Analytics',
          headerLeft: () => <HamburgerMenu />, 
          tabBarIcon: ({ color, focused }) => <TabBarIcon name="analytics" color={color} focused={focused} />, 
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          headerShown: true,
          headerTitle: 'Tasks',
          headerLeft: () => <HamburgerMenu />, 
          tabBarIcon: ({ color, focused }) => <TabBarIcon name="list" color={color} focused={focused} />, 
        }}
      />
    </Tabs>
  );
}
