import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PreferencesTabs: React.FC = () => {
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? 'light';
  const backgroundColor = Colors[colorScheme].backgroundPrimary;
  const cardColor = Colors[colorScheme].backgroundSecondary;
  const textColor = Colors[colorScheme].text;
  const accentColor = Colors[colorScheme].tint;

  const [remindEveryday, setRemindEveryday] = useState(true);
  const [sendUsage, setSendUsage] = useState(true);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor }}>
      {/* Header with back button */}
      <View style={[styles.header, { backgroundColor }]}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backButton}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Settings</Text>
        <View style={styles.headerSpacer} />
      </View>
      
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: accentColor }]}>Appearance</Text>
          <View style={styles.row}><Text style={[styles.label, { color: textColor }]}>Theme (Pro version)</Text><Text style={styles.value}>Original</Text></View>
          <View style={styles.row}><Text style={[styles.label, { color: textColor }]}>UI mode</Text><Text style={styles.value}>Light</Text></View>
          <View style={styles.row}><Text style={[styles.label, { color: textColor }]}>Currency sign</Text><Text style={styles.value}>Indian Rupee - INR</Text></View>
          <View style={styles.row}><Text style={[styles.label, { color: textColor }]}>Currency position</Text><Text style={styles.value}>At start of amount</Text></View>
          <View style={styles.row}><Text style={[styles.label, { color: textColor }]}>Decimal places</Text><Text style={styles.value}>2 (eg. 10.45)</Text></View>
        </View>
        
        <View style={styles.separator} />
        
        {/* Security Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: accentColor }]}>Security</Text>
          <View style={styles.row}>
            <View>
              <Text style={[styles.label, { color: textColor }]}>Passcode protection (Pro version)</Text>
              <Text style={styles.value}>Requires a Passcode to enter MyMoney app</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.separator} />
        
        {/* Notification Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: accentColor }]}>Notification</Text>
          <View style={styles.row}>
            <View>
              <Text style={[styles.label, { color: textColor }]}>Remind everyday</Text>
              <Text style={styles.value}>Remind to add expenses occasionally</Text>
            </View>
            <Switch value={remindEveryday} onValueChange={setRemindEveryday} trackColor={{ true: accentColor, false: '#ccc' }} thumbColor={remindEveryday ? accentColor : '#eee'} />
          </View>
          <View style={styles.row}><Text style={[styles.label, { color: textColor }]}>Notification settings</Text></View>
        </View>
        
        <View style={styles.separator} />
        
        {/* About Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: accentColor }]}>About</Text>
          <View style={styles.row}>
            <View>
              <Text style={[styles.label, { color: textColor }]}>Send crash and usage statistics</Text>
              <Text style={styles.value}>Automatically send crash and usage report to improve MyMoney.</Text>
            </View>
            <Switch value={sendUsage} onValueChange={setSendUsage} trackColor={{ true: accentColor, false: '#ccc' }} thumbColor={sendUsage ? accentColor : '#eee'} />
          </View>
          <View style={styles.row}><Text style={[styles.label, { color: textColor }]}>Privacy policy</Text></View>
          <View style={styles.row}><Text style={[styles.value, { color: textColor, fontSize: 13 }]}>MyMoney : 5.8-free{"\n"}Developed by Ananta Raha{"\n"}contact.ananta.raha@gmail.com</Text></View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 16,
  },
  headerSpacer: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEFE0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    letterSpacing: 0.2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 2,
  },
  value: {
    fontSize: 14,
    color: '#819A91',
    opacity: 0.8,
  },
  separator: {
    height: 1,
    backgroundColor: '#EEEFE0',
  },
});

export default PreferencesTabs; 