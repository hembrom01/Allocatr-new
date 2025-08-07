import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DeleteResetScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? 'light';
  const backgroundColor = Colors[colorScheme].backgroundPrimary;
  const textColor = Colors[colorScheme].text;
  const accentColor = Colors[colorScheme].tint;

  const [showFirstConfirm, setShowFirstConfirm] = useState(false);
  const [showFinalConfirm, setShowFinalConfirm] = useState(false);

  function handleReset() {
    // TODO: Implement actual reset logic here
    // This would clear all categories, tasks, and tracking data
    alert('All data has been reset successfully!');
    setShowFinalConfirm(false);
    navigation.goBack();
  }

  function cancelReset() {
    setShowFirstConfirm(false);
    setShowFinalConfirm(false);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor }}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor }]}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backButton}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Delete & Reset</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content}>
        {!showFirstConfirm && !showFinalConfirm ? (
          /* Main Content */
          <View style={styles.mainContent}>
            <View style={styles.iconContainer}>
              <Ionicons name="trash-outline" size={64} color="#FF6B35" />
            </View>
            
            <Text style={[styles.title, { color: textColor }]}>Delete All Data</Text>
            
            <Text style={[styles.description, { color: textColor }]}>
              This action will permanently delete all your data from the app. This includes:
            </Text>

            <View style={styles.dataList}>
              <View style={styles.dataItem}>
                <Ionicons name="folder-outline" size={20} color="#FF6B35" />
                <Text style={[styles.dataItemText, { color: textColor }]}>All categories</Text>
              </View>
              <View style={styles.dataItem}>
                <Ionicons name="list-outline" size={20} color="#FF6B35" />
                <Text style={[styles.dataItemText, { color: textColor }]}>All tasks</Text>
              </View>
              <View style={styles.dataItem}>
                <Ionicons name="timer-outline" size={20} color="#FF6B35" />
                <Text style={[styles.dataItemText, { color: textColor }]}>All tracking data</Text>
              </View>
              <View style={styles.dataItem}>
                <Ionicons name="analytics-outline" size={20} color="#FF6B35" />
                <Text style={[styles.dataItemText, { color: textColor }]}>All progress history</Text>
              </View>
            </View>

            <View style={styles.warningBox}>
              <Ionicons name="warning" size={24} color="#FF6B35" />
              <Text style={[styles.warningText, { color: textColor }]}>
                This action cannot be undone. All data will be permanently lost.
              </Text>
            </View>

            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={() => setShowFirstConfirm(true)}
            >
              <Ionicons name="trash" size={20} color="#fff" />
              <Text style={styles.deleteButtonText}>Delete All Data</Text>
            </TouchableOpacity>
          </View>
        ) : showFirstConfirm && !showFinalConfirm ? (
          /* First Confirmation */
          <View style={styles.confirmContent}>
            <View style={styles.iconContainer}>
              <Ionicons name="warning" size={64} color="#FF6B35" />
            </View>
            
            <Text style={[styles.title, { color: textColor }]}>Are You Sure?</Text>
            
            <Text style={[styles.description, { color: textColor }]}>
              You're about to permanently delete all your data. This action cannot be undone.
            </Text>

            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={cancelReset}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.continueButton}
                onPress={() => {
                  setShowFirstConfirm(false);
                  setShowFinalConfirm(true);
                }}
              >
                <Text style={styles.continueButtonText}>Continue</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          /* Final Confirmation */
          <View style={styles.confirmContent}>
            <View style={styles.iconContainer}>
              <Ionicons name="alert-circle" size={64} color="#FF4444" />
            </View>
            
            <Text style={[styles.title, { color: textColor }]}>Final Warning</Text>
            
            <Text style={[styles.description, { color: textColor }]}>
              This is your last chance to cancel. All data will be permanently deleted:
            </Text>

            <View style={styles.finalList}>
              <Text style={[styles.finalItem, { color: textColor }]}>• All categories</Text>
              <Text style={[styles.finalItem, { color: textColor }]}>• All tasks</Text>
              <Text style={[styles.finalItem, { color: textColor }]}>• All tracking data</Text>
              <Text style={[styles.finalItem, { color: textColor }]}>• All progress history</Text>
            </View>

            <View style={styles.warningBox}>
              <Ionicons name="alert-circle" size={24} color="#FF4444" />
              <Text style={[styles.warningText, { color: textColor }]}>
                This action is irreversible!
              </Text>
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={cancelReset}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.finalDeleteButton}
                onPress={handleReset}
              >
                <Ionicons name="trash" size={20} color="#fff" />
                <Text style={styles.finalDeleteButtonText}>Delete Everything</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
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
  content: {
    flex: 1,
    padding: 20,
  },
  mainContent: {
    alignItems: 'center',
    paddingTop: 40,
  },
  confirmContent: {
    alignItems: 'center',
    paddingTop: 40,
  },
  iconContainer: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  dataList: {
    width: '100%',
    marginBottom: 32,
  },
  dataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginBottom: 8,
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    borderRadius: 12,
  },
  dataItemText: {
    fontSize: 16,
    marginLeft: 12,
    fontWeight: '500',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 32,
    maxWidth: 300,
  },
  warningText: {
    fontSize: 14,
    marginLeft: 12,
    fontWeight: '500',
    flex: 1,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B35',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    minWidth: 200,
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 16,
  },
  cancelButton: {
    backgroundColor: '#A7C1A8',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 100,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  continueButton: {
    backgroundColor: '#4F8EF7',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 100,
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  finalDeleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF4444',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 160,
    justifyContent: 'center',
  },
  finalDeleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  finalList: {
    width: '100%',
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  finalItem: {
    fontSize: 16,
    marginBottom: 8,
    paddingLeft: 20,
  },
}); 