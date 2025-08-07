import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { DrawerContentComponentProps } from '@react-navigation/drawer';
import { useNavigation } from '@react-navigation/native';
import Constants from 'expo-constants';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../stores/authStore';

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

export function SideDrawer(props: DrawerContentComponentProps) {
  const navigation = useNavigation();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const [avatar, setAvatar] = useState<string | null>(null);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState('person-circle-outline');
  const textColor = Colors[colorScheme].text;
  const mutedColor = Colors[colorScheme].accent;
  const backgroundColor = Colors[colorScheme].background;
  const appVersion = Constants.expoConfig?.version || '1.0.0-free';

  // Auth state
  const { user, isAuthenticated, isLoading, signInWithGoogle, logout } = useAuthStore();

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

  // Placeholder logic for actions
  function handleExport() { alert('Export Data feature coming soon!'); }
  function handleBackup() { alert('Backup & Restore feature coming soon!'); }
  function handleReset() { router.push('/delete-reset'); }
  function handlePro() { alert('Pro Version feature coming soon!'); }
  function handleLike() { alert('Like Allocator feature coming soon!'); }
  function handleHelp() { alert('Help feature coming soon!'); }
  function handleFeedback() { alert('Feedback feature coming soon!'); }
  async function handleLogin() {
    try {
      await signInWithGoogle();
    } catch (e) {
      alert('Google Sign-In failed.');
    }
  }
  async function handleSignup() {
    try {
      await signInWithGoogle();
    } catch (e) {
      alert('Google Sign-Up failed.');
    }
  }

  return (
    <View style={[styles.drawer, { backgroundColor }]} {...props}>
      {/* Top: App Name & Version */}
      <View style={[styles.topSection, { marginTop: 32, marginBottom: 12 }]}>
        <Text style={{ fontFamily: 'Gistesy', fontSize: 32, color: textColor, marginBottom: 2 }}>Allocatr</Text>
        <Text style={[styles.appVersion, { color: mutedColor }]}>{appVersion}</Text>
      </View>
      {/* Avatar, Login/Signup - moved up */}
      <View style={[styles.bottomSection, { marginBottom: 36, marginTop: 8 }]}>
        <View style={{ alignItems: 'center', marginBottom: 8 }}>
          <TouchableOpacity onPress={() => setShowIconPicker(true)} style={styles.avatarContainer} accessibilityLabel="Change avatar">
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatarImg} />
            ) : (
              <Ionicons name={selectedIcon as any} size={56} color="#888" />
            )}
            <View style={styles.avatarEditIcon}>
              <Ionicons name="camera" size={18} color="#fff" />
            </View>
          </TouchableOpacity>
          {isAuthenticated && user ? (
            <>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: textColor, marginTop: 8 }}>{user.name || user.email}</Text>
              <TouchableOpacity onPress={logout} style={[styles.uploadBtn, { backgroundColor: 'transparent' }]}> 
                <Text style={[styles.uploadBtnText, { color: textColor }]}>Logout</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity onPress={pickImage} style={[styles.uploadBtn, { backgroundColor: 'transparent' }]}> 
              <Text style={[styles.uploadBtnText, { color: textColor }]}>Upload</Text>
            </TouchableOpacity>
          )}
          {/* Icon Picker Modal */}
          {showIconPicker && (
            <TouchableOpacity
              style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 20 }}
              activeOpacity={1}
              onPress={() => setShowIconPicker(false)}
            >
              <View style={styles.iconPickerModal} pointerEvents="box-none">
                <View style={styles.iconPickerGrid}>
                  {iconOptions.map((icon, index) => (
                    <TouchableOpacity 
                      key={`${icon}-${index}`} 
                      onPress={() => { setSelectedIcon(icon); setShowIconPicker(false); }} 
                      style={styles.iconOption}
                    >
                      <Ionicons name={icon as any} size={32} color="#888" />
                    </TouchableOpacity>
                  ))}
                </View>
                <TouchableOpacity onPress={() => setShowIconPicker(false)} style={styles.iconPickerClose}>
                  <Ionicons name="close" size={22} color="#888" />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
        </View>
        {!isAuthenticated && (
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 8 }}>
            <TouchableOpacity style={styles.authBtn} onPress={handleLogin} disabled={isLoading}>
              <Ionicons name="log-in-outline" size={18} color="#4F8EF7" />
              <Text style={[styles.authBtnText, { color: textColor }]}>Login</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.authBtn} onPress={handleSignup} disabled={isLoading}>
              <Ionicons name="person-add-outline" size={18} color="#4F8EF7" />
              <Text style={[styles.authBtnText, { color: textColor }]}>Signup</Text>
            </TouchableOpacity>
            {isLoading && <ActivityIndicator size="small" color={textColor} style={{ marginLeft: 8 }} />}
          </View>
        )}
        <Text style={[styles.bottomInfo, { color: mutedColor }]}>Allocator © {new Date().getFullYear()} | Free Version</Text>
      </View>
      <View style={styles.divider} />
      {/* Settings */}
      <TouchableOpacity style={[styles.menuItem, { backgroundColor: 'transparent' }]} onPress={() => props.navigation.navigate('Preferences')}>
        <Ionicons name="settings-outline" size={22} color={textColor} style={styles.menuIcon} />
        <Text style={[styles.menuLabel, { color: textColor }]}>Settings</Text>
      </TouchableOpacity>
      <View style={styles.sectionDivider} />
      {/* Management Section */}
      <Text style={[styles.sectionHeader, { color: mutedColor }]}>Management</Text>
      <TouchableOpacity style={[styles.menuItem, { backgroundColor: 'transparent' }]} onPress={handleExport}>
        <Ionicons name="document-outline" size={22} color={textColor} style={styles.menuIcon} />
        <Text style={[styles.menuLabel, { color: textColor }]}>Export Data</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.menuItem, { backgroundColor: 'transparent' }]} onPress={handleBackup}>
        <Ionicons name="save-outline" size={22} color={textColor} style={styles.menuIcon} />
        <Text style={[styles.menuLabel, { color: textColor }]}>Backup & Restore</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.menuItem, { backgroundColor: 'transparent' }]} onPress={handleReset}>
        <Ionicons name="trash-outline" size={22} color={textColor} style={styles.menuIcon} />
        <Text style={[styles.menuLabel, { color: textColor }]}>Delete & Reset</Text>
      </TouchableOpacity>
      <View style={styles.sectionDivider} />
      {/* Application Section */}
      <Text style={[styles.sectionHeader, { color: mutedColor }]}>Application</Text>
      <TouchableOpacity style={[styles.menuItem, { backgroundColor: 'transparent' }]} onPress={handlePro}>
        <Ionicons name="star-outline" size={22} color={textColor} style={styles.menuIcon} />
        <Text style={[styles.menuLabel, { color: textColor }]}>Pro Version</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.menuItem, { backgroundColor: 'transparent' }]} onPress={handleLike}>
        <Ionicons name="thumbs-up-outline" size={22} color={textColor} style={styles.menuIcon} />
        <Text style={[styles.menuLabel, { color: textColor }]}>Like Allocator</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.menuItem, { backgroundColor: 'transparent' }]} onPress={handleHelp}>
        <Ionicons name="help-circle-outline" size={22} color={textColor} style={styles.menuIcon} />
        <Text style={[styles.menuLabel, { color: textColor }]}>Help</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.menuItem, { backgroundColor: 'transparent' }]} onPress={handleFeedback}>
        <Ionicons name="mail-outline" size={22} color={textColor} style={styles.menuIcon} />
        <Text style={[styles.menuLabel, { color: textColor }]}>Feedback</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  drawer: {
    flex: 1,
    paddingTop: 32,
    paddingHorizontal: 18,
    paddingBottom: 8,
  },
  topSection: {
    alignItems: 'center',
    marginBottom: 2,
  },
  appName: {
    fontWeight: 'bold',
    fontSize: 22,
    marginBottom: 2,
  },
  appVersion: {
    fontSize: 13,
    marginBottom: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#D1D8BE',
    marginVertical: 8,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#EEEFE0',
    marginVertical: 10,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 2,
    marginLeft: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 2,
    paddingHorizontal: 2,
    backgroundColor: '#EEEFE0',
  },
  menuIcon: {
    marginRight: 14,
  },
  menuLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#D1D8BE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    position: 'relative',
  },
  avatarImg: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarEditIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#A7C1A8',
    borderRadius: 12,
    padding: 2,
  },
  uploadBtn: {
    marginTop: 2,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#A7C1A8',
  },
  uploadBtnText: {
    fontSize: 13,
    fontWeight: '500',
  },
  iconPickerModal: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    backgroundColor: '#EEEFE0',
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
    backgroundColor: '#D1D8BE',
  },
  iconPickerClose: {
    alignSelf: 'center',
    marginTop: 4,
    padding: 4,
  },
  authBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#A7C1A8',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginHorizontal: 4,
  },
  authBtnText: {
    fontWeight: '500',
    marginLeft: 4,
    fontSize: 14,
  },
  bottomSection: {
    marginTop: 8,
    alignItems: 'center',
  },
  bottomInfo: {
    fontSize: 12,
    marginTop: 6,
    marginBottom: 2,
    textAlign: 'center',
  },
});

export default SideDrawer; 