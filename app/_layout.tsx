import { CedarvilleCursive_400Regular } from '@expo-google-fonts/cedarville-cursive';
import { Ionicons } from '@expo/vector-icons';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { createDrawerNavigator, DrawerContentComponentProps } from '@react-navigation/drawer';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import Constants from 'expo-constants';
import { useFonts } from 'expo-font';
import * as ImagePicker from 'expo-image-picker';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/useColorScheme';
import SideDrawer from '../components/SideDrawer';
import { useAuthStore } from '../stores/authStore';
import DeleteResetScreen from './delete-reset';
import MainTabsNavigator from './MainTabsNavigator';
import PreferencesScreen from './preferences';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const Drawer = createDrawerNavigator();

function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { width } = useWindowDimensions();
  const [avatar, setAvatar] = useState<string | null>(null);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState('person-circle-outline');
  const [mode, setMode] = useState<'system' | 'light' | 'dark'>('system');
  const appVersion = Constants.expoConfig?.version || '1.0.0';
  const iconOptions = [
    'person-circle-outline',
    'happy-outline',
    'rocket-outline',
    'paw-outline',
    'leaf-outline',
    'star-outline',
    'flame-outline',
    'bulb-outline',
    'cloud-outline',
    'cafe-outline',
  ];

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setAvatar(result.assets[0].uri);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top', 'bottom', 'left']}>
      <View style={[drawerStyles.drawer, { width: Math.min(width * 0.75, 320), shadowColor: 'transparent', shadowOpacity: 0, shadowRadius: 0, elevation: 0, paddingHorizontal: 24, alignItems: 'center' }]}> {/* Modern, mobile-friendly, centered */}
        {/* App Name & Version */}
        <View style={{ alignItems: 'center', marginTop: 32 }}>
          <Text style={{ fontFamily: 'CedarvilleCursive_400Regular', fontSize: 32, marginBottom: 2 }}>Allocator</Text>
          <Text style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>v{appVersion}</Text>
        </View>
        <View style={drawerStyles.separator} />
        {/* Avatar & Auth */}
        <View style={{ alignItems: 'center', marginVertical: 16 }}>
          <TouchableOpacity onPress={() => setShowIconPicker(true)} style={drawerStyles.avatarContainer} accessibilityLabel="Change avatar">
            {avatar ? (
              <Image source={{ uri: avatar }} style={drawerStyles.avatarImg} />
            ) : (
              <Ionicons name={selectedIcon as any} size={56} color="#888" />
            )}
            <View style={drawerStyles.avatarEditIcon}>
              <Ionicons name="camera" size={18} color="#fff" />
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={pickImage} style={drawerStyles.uploadBtn}>
            <Text style={drawerStyles.uploadBtnText}>Upload</Text>
          </TouchableOpacity>
          {/* Icon Picker Modal */}
          {showIconPicker && (
            <View style={drawerStyles.iconPickerModal}>
              <View style={drawerStyles.iconPickerGrid}>
                {iconOptions.map(icon => (
                  <TouchableOpacity key={icon} onPress={() => { setSelectedIcon(icon); setShowIconPicker(false); }} style={drawerStyles.iconOption}>
                    <Ionicons name={icon as any} size={32} color="#888" />
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity onPress={() => setShowIconPicker(false)} style={drawerStyles.iconPickerClose}>
                <Ionicons name="close" size={22} color="#888" />
              </TouchableOpacity>
            </View>
          )}
          <View style={{ flexDirection: 'row', marginTop: 10 }}>
            <TouchableOpacity style={drawerStyles.authBtn}><Ionicons name="log-in-outline" size={18} color="#4F8EF7" /><Text style={drawerStyles.authBtnText}>Login</Text></TouchableOpacity>
            <TouchableOpacity style={drawerStyles.authBtn}><Ionicons name="person-add-outline" size={18} color="#4F8EF7" /><Text style={drawerStyles.authBtnText}>Signup</Text></TouchableOpacity>
          </View>
        </View>
        <View style={drawerStyles.separator} />
        {/* Navigation/Actions */}
        <View style={{ marginVertical: 10, alignItems: 'center', width: '100%' }}>
          <TouchableOpacity style={drawerStyles.drawerItem}><Ionicons name="download-outline" size={20} color="#4F8EF7" style={{ marginRight: 12 }} /><Text style={drawerStyles.drawerItemText}>Export Data</Text></TouchableOpacity>
          <TouchableOpacity style={drawerStyles.drawerItem}><Ionicons name="refresh-outline" size={20} color="#4F8EF7" style={{ marginRight: 12 }} /><Text style={drawerStyles.drawerItemText}>Reset Data</Text></TouchableOpacity>
          <View style={drawerStyles.themeRow}>
            <Ionicons name="color-palette-outline" size={20} color="#4F8EF7" style={{ marginRight: 12 }} />
            <Text style={drawerStyles.drawerItemText}>Theme</Text>
            <TouchableOpacity onPress={() => setMode('light')} style={[drawerStyles.modeBtn, mode === 'light' && drawerStyles.modeBtnActive]}><Ionicons name="sunny-outline" size={18} color={mode === 'light' ? '#fff' : '#4F8EF7'} /></TouchableOpacity>
            <TouchableOpacity onPress={() => setMode('dark')} style={[drawerStyles.modeBtn, mode === 'dark' && drawerStyles.modeBtnActive]}><Ionicons name="moon-outline" size={18} color={mode === 'dark' ? '#fff' : '#4F8EF7'} /></TouchableOpacity>
            <TouchableOpacity onPress={() => setMode('system')} style={[drawerStyles.modeBtn, mode === 'system' && drawerStyles.modeBtnActive]}><Ionicons name="desktop-outline" size={18} color={mode === 'system' ? '#fff' : '#4F8EF7'} /></TouchableOpacity>
          </View>
        </View>
        <View style={drawerStyles.separator} />
        {/* Preferences & Info */}
        <View style={{ alignItems: 'center', width: '100%' }}>
          <Text style={drawerStyles.prefHeading}>Preferences</Text>
          <TouchableOpacity style={drawerStyles.drawerItem}><Ionicons name="chatbubble-ellipses-outline" size={20} color="#4F8EF7" style={{ marginRight: 12 }} /><Text style={drawerStyles.drawerItemText}>Give Feedback</Text></TouchableOpacity>
          <TouchableOpacity style={drawerStyles.drawerItem}><Ionicons name="document-text-outline" size={20} color="#4F8EF7" style={{ marginRight: 12 }} /><Text style={drawerStyles.drawerItemText}>Terms & Conditions</Text></TouchableOpacity>
          <TouchableOpacity style={drawerStyles.drawerItem}><Ionicons name="shield-checkmark-outline" size={20} color="#4F8EF7" style={{ marginRight: 12 }} /><Text style={drawerStyles.drawerItemText}>Privacy Policy</Text></TouchableOpacity>
        </View>
        {/* Bottom Section: App Info */}
        <View style={{ flex: 1 }} />
        <View style={{ alignItems: 'center', marginBottom: 18 }}>
          <Text style={{ fontSize: 12, color: '#888', marginBottom: 2 }}>Free Version</Text>
          <Text style={{ fontSize: 12, color: '#888' }}>Allocator © {new Date().getFullYear()}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const drawerStyles = StyleSheet.create({
  drawer: {
    flex: 1,
    backgroundColor: '#fff',
    // Remove border radius to fit screen bounds
    // borderTopRightRadius: 24,
    // borderBottomRightRadius: 24,
    // No shadow for flat look
    // Padding handled inline
  },
  separator: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 12,
    marginHorizontal: 8,
  },
  avatarContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#F5F6FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    position: 'relative',
  },
  avatarImg: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  avatarEditIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#4F8EF7',
    borderRadius: 12,
    padding: 2,
  },
  uploadBtn: {
    marginTop: 2,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#E3F6F5',
  },
  uploadBtnText: {
    color: '#4F8EF7',
    fontSize: 13,
    fontWeight: '500',
  },
  iconPickerModal: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 10,
  },
  iconPickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconOption: {
    margin: 8,
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#F5F6FA',
  },
  iconPickerClose: {
    alignSelf: 'center',
    marginTop: 4,
    padding: 4,
  },
  authBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F6FA',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginHorizontal: 4,
  },
  authBtnText: {
    color: '#4F8EF7',
    fontWeight: '500',
    marginLeft: 4,
    fontSize: 14,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    marginBottom: 2,
  },
  drawerItemText: {
    fontSize: 15,
    color: '#222',
    fontWeight: '500',
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 2,
    marginLeft: 2,
  },
  modeBtn: {
    marginLeft: 8,
    padding: 4,
    borderRadius: 8,
    backgroundColor: '#F5F6FA',
  },
  modeBtnActive: {
    backgroundColor: '#4F8EF7',
  },
  prefHeading: {
    fontSize: 13,
    color: '#888',
    fontWeight: 'bold',
    marginTop: 18,
    marginBottom: 2,
    marginLeft: 8,
    letterSpacing: 0.5,
  },
});

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { isAuthenticated } = useAuthStore();
  const [fontsLoaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    CedarvilleCursive_400Regular,
    Gistesy: require('../assets/fonts/Gistesy.ttf'),
    ...FontAwesome.font,
  });

  useEffect(() => {
    let timeout: number;
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    } else {
      // Fallback: hide splash after 5s even if fonts fail
      timeout = setTimeout(() => SplashScreen.hideAsync(), 5000);
    }
    return () => clearTimeout(timeout);
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Drawer.Navigator
        drawerContent={(props: DrawerContentComponentProps) => <SideDrawer {...props} />}
        screenOptions={{
          headerShown: false,
          drawerType: 'slide',
          overlayColor: 'rgba(0,0,0,0.12)',
        }}
      >
        <Drawer.Screen 
          name="MainTabs" 
          options={{ drawerLabel: 'Home', title: 'Home' }}
          component={MainTabsNavigator}
        />
        <Drawer.Screen
          name="Preferences"
          options={{ drawerLabel: 'Preferences', title: 'Preferences' }}
          component={PreferencesScreen}
        />
        <Drawer.Screen
          name="DeleteReset"
          options={{ drawerLabel: 'Delete/Reset', title: 'Delete/Reset' }}
          component={DeleteResetScreen}
        />
      </Drawer.Navigator>
    </ThemeProvider>
  );
}
