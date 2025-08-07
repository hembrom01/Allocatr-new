import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTaskStore } from '../stores/taskStore';
import AddCategoryModal from './AddCategoryModal';

const ICON_GRID = [
  { name: 'work', icon: 'briefcase-outline', bg: '#A7C1A8' },
  { name: 'home', icon: 'home-outline', bg: '#D1D8BE' },
  { name: 'fitness', icon: 'barbell-outline', bg: '#A7C1A8' },
  { name: 'shopping', icon: 'cart-outline', bg: '#EEEFE0' },
  { name: 'study', icon: 'book-outline', bg: '#D1D8BE' },
  { name: 'health', icon: 'heart-outline', bg: '#A7C1A8' },
  { name: 'food', icon: 'restaurant-outline', bg: '#EEEFE0' },
  { name: 'finance', icon: 'cash-outline', bg: '#D1D8BE' },
  { name: 'travel', icon: 'airplane-outline', bg: '#A7C1A8' },
  { name: 'event', icon: 'calendar-outline', bg: '#EEEFE0' },
  { name: 'music', icon: 'musical-notes-outline', bg: '#D1D8BE' },
  { name: 'movie', icon: 'film-outline', bg: '#A7C1A8' },
  { name: 'pet', icon: 'paw-outline', bg: '#EEEFE0' },
  { name: 'cleaning', icon: 'water-outline', bg: '#D1D8BE' },
  { name: 'car', icon: 'car-outline', bg: '#A7C1A8' },
  { name: 'game', icon: 'game-controller-outline', bg: '#EEEFE0' },
  { name: 'meditate', icon: 'leaf-outline', bg: '#D1D8BE' },
  { name: 'repair', icon: 'construct-outline', bg: '#A7C1A8' },
  { name: 'meeting', icon: 'people-outline', bg: '#EEEFE0' },
  { name: 'goal', icon: 'checkmark-done-outline', bg: '#D1D8BE' },
];

const DEFAULT_CATEGORIES = ['Work', 'Personal', 'Study', 'Fitness', 'Shopping', 'Health'];
const PERIODS = ['Week', 'Month', 'Year', 'Custom'];
const FREQUENCIES = ['Daily', 'Weekly', 'Monthly'];

interface AddTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; category: string; icon: string; period: string; frequency: string; time: string }) => void;
}

const AddTaskModal: React.FC<AddTaskModalProps> = ({ visible, onClose, onSubmit }) => {
  const { categories: storeCategories, addCategory } = useTaskStore();
  
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [icon, setIcon] = useState(ICON_GRID[0].icon);
  const [period, setPeriod] = useState(PERIODS[0]);
  const [frequency, setFrequency] = useState(FREQUENCIES[0]);
  const [time, setTime] = useState('');
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);

  // Get category names from store and combine with defaults
  const allCategories = [...DEFAULT_CATEGORIES, ...storeCategories.map(cat => cat.name)];
  
  // Set initial category if not set and categories exist
  React.useEffect(() => {
    if (!category && allCategories.length > 0) {
      setCategory(allCategories[0]);
    }
  }, [allCategories, category]);

  function handleCreate() {
    if (!name.trim() || !category) return;
    onSubmit({ name, category, icon, period, frequency, time });
    setName('');
    setCategory(allCategories[0] || '');
    setIcon(ICON_GRID[0].icon);
    setPeriod(PERIODS[0]);
    setFrequency(FREQUENCIES[0]);
    setTime('');
  }

  function handleCategoryCreated(categoryData: { name: string; color: string; icon: string }) {
    // Add the new category to the global store
    addCategory(categoryData);
    setCategory(categoryData.name);
    setShowAddCategoryModal(false);
  }

  return (
    <>
      <Modal visible={visible} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.12)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: '92%', maxWidth: 400, backgroundColor: '#F8FAF7', borderRadius: 20, padding: 24, shadowColor: '#000', shadowOpacity: 0.10, shadowRadius: 16, elevation: 8 }}>
            <Text style={{ fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: 18 }}>Create Task</Text>
            <Text style={{ fontSize: 15, fontWeight: '600', marginBottom: 4 }}>Task Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter task name"
              style={{ height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#A7C1A8', backgroundColor: '#fff', marginBottom: 14, paddingHorizontal: 14, fontSize: 16 }}
            />
            <Text style={{ fontSize: 15, fontWeight: '600', marginBottom: 4 }}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', paddingVertical: 8, marginBottom: 14 }}>
              {allCategories.map((cat, index) => (
                <TouchableOpacity
                  key={`${cat}-${index}`}
                  style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, backgroundColor: category === cat ? '#A7C1A8' : '#EEEFE0', marginRight: 8 }}
                  onPress={() => setCategory(cat)}
                  accessibilityRole="button"
                  accessibilityLabel={cat}
                >
                  <Text style={{ fontSize: 15, color: category === cat ? '#fff' : '#222', fontWeight: '500' }}>{cat}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, backgroundColor: '#A7C1A8', marginRight: 8, flexDirection: 'row', alignItems: 'center' }}
                onPress={() => setShowAddCategoryModal(true)}
                accessibilityRole="button"
                accessibilityLabel="Create new category"
              >
                <Ionicons name="add" size={16} color="#fff" style={{ marginRight: 4 }} />
                <Text style={{ fontSize: 15, color: '#fff', fontWeight: '500' }}>New</Text>
              </TouchableOpacity>
            </ScrollView>
            <Text style={{ fontSize: 15, fontWeight: '600', marginBottom: 4 }}>Icon</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', paddingVertical: 8, marginBottom: 14 }}>
              {ICON_GRID.map(item => (
                <TouchableOpacity
                  key={item.icon}
                  style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: item.bg, alignItems: 'center', justifyContent: 'center', marginHorizontal: 6, borderWidth: icon === item.icon ? 2 : 0, borderColor: icon === item.icon ? '#A7C1A8' : 'transparent' }}
                  onPress={() => setIcon(item.icon)}
                  accessibilityRole="button"
                  accessibilityLabel={item.name}
                >
                  <Ionicons name={item.icon as any} size={28} color={'#222'} />
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: '600', marginBottom: 4 }}>Allocation Period</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', paddingVertical: 4 }}>
                  {PERIODS.map(p => (
                    <TouchableOpacity
                      key={p}
                      style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: period === p ? '#A7C1A8' : '#EEEFE0', marginRight: 8 }}
                      onPress={() => setPeriod(p)}
                      accessibilityRole="button"
                      accessibilityLabel={p}
                    >
                      <Text style={{ fontSize: 14, color: period === p ? '#fff' : '#222', fontWeight: '500' }}>{p}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: '600', marginBottom: 4 }}>Frequency</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', paddingVertical: 4 }}>
                  {FREQUENCIES.map(f => (
                    <TouchableOpacity
                      key={f}
                      style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: frequency === f ? '#A7C1A8' : '#EEEFE0', marginRight: 8 }}
                      onPress={() => setFrequency(f)}
                      accessibilityRole="button"
                      accessibilityLabel={f}
                    >
                      <Text style={{ fontSize: 14, color: frequency === f ? '#fff' : '#222', fontWeight: '500' }}>{f}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
            <Text style={{ fontSize: 15, fontWeight: '600', marginBottom: 4 }}>Allocated Time (min)</Text>
            <TextInput
              value={time}
              onChangeText={setTime}
              placeholder="e.g. 60"
              keyboardType="numeric"
              style={{ height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#A7C1A8', backgroundColor: '#fff', marginBottom: 18, paddingHorizontal: 14, fontSize: 16 }}
            />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity
                style={{ flex: 1, height: 44, borderRadius: 12, backgroundColor: '#A7C1A8', alignItems: 'center', justifyContent: 'center' }}
                onPress={handleCreate}
                accessibilityRole="button"
              >
                <Text style={{ fontSize: 16, fontWeight: '600', color: '#fff' }}>Create Task</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, height: 44, borderRadius: 12, backgroundColor: '#EEEFE0', alignItems: 'center', justifyContent: 'center' }}
                onPress={onClose}
                accessibilityRole="button"
              >
                <Text style={{ fontSize: 16, fontWeight: '600', color: '#222' }}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      <AddCategoryModal
        visible={showAddCategoryModal}
        onClose={() => setShowAddCategoryModal(false)}
        onSubmit={handleCategoryCreated}
      />
    </>
  );
};

export default AddTaskModal; 