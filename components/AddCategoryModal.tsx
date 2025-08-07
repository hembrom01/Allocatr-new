import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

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

const COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#FFD700', '#A259FF', '#FF6F91', '#43E97B', '#38A1DB',
];

interface AddCategoryModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; color: string; icon: string }) => void;
}

const AddCategoryModal: React.FC<AddCategoryModalProps> = ({ visible, onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [icon, setIcon] = useState(ICON_GRID[0].icon);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);

  function handleCreate() {
    if (!name.trim()) return;
    onSubmit({ name, color, icon });
    setName('');
    setColor(COLORS[0]);
    setIcon(ICON_GRID[0].icon);
  }

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.12)', justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ width: '92%', maxWidth: 400, backgroundColor: '#F8FAF7', borderRadius: 20, padding: 24, shadowColor: '#000', shadowOpacity: 0.10, shadowRadius: 16, elevation: 8 }}>
          <Text style={{ fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: 18 }}>Create Category</Text>
          <Text style={{ fontSize: 15, fontWeight: '600', marginBottom: 4 }}>Category Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Enter category name"
            style={{ height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#A7C1A8', backgroundColor: '#fff', marginBottom: 14, paddingHorizontal: 14, fontSize: 16 }}
          />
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
          <Text style={{ fontSize: 15, fontWeight: '600', marginBottom: 4 }}>Color</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 18 }}>
            {COLORS.map((c, index) => (
              <TouchableOpacity
                key={`${c}-${index}`}
                style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c, margin: 4, borderWidth: color === c ? 2 : 0, borderColor: color === c ? '#A7C1A8' : 'transparent' }}
                onPress={() => setColor(c)}
                accessibilityRole="button"
                accessibilityLabel={c}
              />
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <TouchableOpacity
              style={{ flex: 1, height: 44, borderRadius: 12, backgroundColor: '#A7C1A8', alignItems: 'center', justifyContent: 'center' }}
              onPress={handleCreate}
              accessibilityRole="button"
            >
              <Text style={{ fontSize: 16, fontWeight: '600', color: '#fff' }}>Create Category</Text>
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
  );
};

export default AddCategoryModal; 