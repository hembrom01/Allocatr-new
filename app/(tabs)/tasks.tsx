import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Dimensions, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AddCategoryModal from '../../components/AddCategoryModal';
import AddTaskModal from '../../components/AddTaskModal';
import { Button } from '../../components/ui/Button';
import { useTaskStore } from '../../stores/taskStore';

const ICONS = [
  // Productive
  'briefcase', 'calendar', 'clipboard', 'document', 'book', 'bulb', 'code', 'construct', 'create', 'desktop', 'school', 'stats-chart', 'trending-up', 'cash', 'business',
  // Action
  'flash', 'alarm', 'timer', 'rocket', 'flame', 'walk', 'bicycle', 'car', 'airplane', 'navigate', 'compass', 'flag', 'trophy', 'medal', 'checkmark-done',
  // Sports
  'football', 'basketball', 'tennisball', 'golf', 'barbell', 'fitness',
  // Social
  'people', 'chatbubble', 'chatbubbles', 'call', 'mail', 'at', 'heart', 'happy', 'thumbs-up', 'thumbs-down', 'hand-left', 'hand-right', 'person', 'person-add', 'person-circle',
  // Others
  'home', 'star', 'game-controller', 'paw', 'leaf', 'cloud', 'rainy', 'sunny', 'moon', 'restaurant', 'cafe', 'cart', 'camera', 'film', 'brush', 'color-palette', 'image', 'gift', 'balloon', 'beer', 'wine', 'ice-cream', 'pizza', 'fast-food', 'bed', 'glasses', 'umbrella', 'shapes', 'cube', 'ellipse', 'square', 'triangle', 'diamond', 'ellipse-outline', 'square-outline', 'triangle-outline', 'diamond-outline',
];

function chunkArray<T>(arr: T[], chunkSize: number): T[][] {
  const res: T[][] = [];
  for (let i = 0; i < chunkSize; i++) res.push([]);
  arr.forEach((item, idx) => res[idx % chunkSize].push(item));
  return res;
}

const ICON_COLUMNS = 6;

const PERIODS = [
  { label: '1 Week', value: 'week' },
  { label: '1 Month', value: 'month' },
  { label: '1 Year', value: 'year' },
  { label: 'Custom', value: 'custom' },
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MODAL_WIDTH = Math.min(SCREEN_WIDTH * 0.92, 420);

const ICON_GRID: { name: string; icon: string; bg: string }[] = [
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

function chunkIcons<T>(icons: T[], size = 10): T[][] {
  const res: T[][] = [];
  for (let i = 0; i < icons.length; i += size) {
    res.push(icons.slice(i, i + size));
  }
  return res;
}

// Responsive: calculate icon size and spacing based on modal width
const ICON_SIZE = 44;
const ICON_GAP = 10;
const ICONS_PER_ROW = 5;
const ICON_GRID_WIDTH = ICONS_PER_ROW * ICON_SIZE + (ICONS_PER_ROW - 1) * ICON_GAP;

export default function TasksScreen() {
  const [showAddTask, setShowAddTask] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showPeriodDropdown, setShowPeriodDropdown] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [customDateRange, setCustomDateRange] = useState<{ start: Date; end: Date }>({ start: new Date(), end: new Date() });
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showFrequencyDropdown, setShowFrequencyDropdown] = useState(false);
  const [taskMenuOpen, setTaskMenuOpen] = useState<string | null>(null);
  const [editTaskId, setEditTaskId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{ id: string | null, visible: boolean }>({ id: null, visible: false });
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState<string | null>(null);
  const [showDeleteCategoryConfirm, setShowDeleteCategoryConfirm] = useState<{ id: string | null, visible: boolean }>({ id: null, visible: false });

  const {
    tasks,
    categories,
    addTask,
    addCategory,
    deleteTask,
    deleteCategory,
    toggleTaskCompleted,
    updateTask,
  } = useTaskStore();

  const colorScheme = useColorScheme() ?? 'light';
  const backgroundColor = Colors[colorScheme].backgroundPrimary;
  const textColor = Colors[colorScheme].text;
  const tintColor = Colors[colorScheme].tint;
  const surfaceColor = Colors[colorScheme].surface;
  const accentColor = Colors[colorScheme].accent;

  // Group tasks by category - show all categories even if empty
  const tasksByCategory = categories.map(category => ({
    ...category,
    tasks: tasks.filter(task => task.category === category.name &&
      (selectedFilter === 'all' || (selectedFilter === 'active' ? !task.isCompleted : task.isCompleted)))
  }));

  // Sort categories: first by number of tasks (more tasks first), then alphabetically
  const sortedTasksByCategory = tasksByCategory.sort((a, b) => {
    // First sort by number of tasks (more tasks first)
    const taskCountComparison = b.tasks.length - a.tasks.length;
    if (taskCountComparison !== 0) {
      return taskCountComparison;
    }
    // If task counts are the same, sort alphabetically
    return a.name.localeCompare(b.name);
  });

  // Delete confirmation
  const handleDeleteTask = (taskId: string) => {
    setShowDeleteConfirm({ id: taskId, visible: true });
    setTaskMenuOpen(null);
  };
  const confirmDeleteTask = () => {
    if (showDeleteConfirm.id) deleteTask(showDeleteConfirm.id);
    setShowDeleteConfirm({ id: null, visible: false });
  };
  const cancelDeleteTask = () => setShowDeleteConfirm({ id: null, visible: false });

  // Category deletion confirmation
  const handleDeleteCategory = (categoryId: string) => {
    setShowDeleteCategoryConfirm({ id: categoryId, visible: true });
    setCategoryMenuOpen(null);
  };
  const confirmDeleteCategory = () => {
    if (showDeleteCategoryConfirm.id) deleteCategory(showDeleteCategoryConfirm.id);
    setShowDeleteCategoryConfirm({ id: null, visible: false });
  };
  const cancelDeleteCategory = () => setShowDeleteCategoryConfirm({ id: null, visible: false });

  // Close menu on outside click
  const handleMenuOverlayPress = () => setTaskMenuOpen(null);
  const handleCategoryMenuOverlayPress = () => setCategoryMenuOpen(null);

  function handleAddCategorySubmit(data: { name: string; color: string; icon: string }) {
    addCategory(data);
    setShowAddCategoryModal(false);
  }

  // UI
  return (
    <View style={[styles.container, { backgroundColor }]}>  
      <View style={styles.headerRow}>
        <Button
          title="Add Task"
          onPress={() => setShowAddTask(true)}
          variant="secondary"
          style={{ borderRadius: 16, paddingVertical: 6, paddingHorizontal: 18, minWidth: 0, width: 120 }}
          textStyle={{ fontSize: 14, fontWeight: '500' }}
        />
      </View>
      <View style={styles.separator} />
      <ScrollView style={styles.content}>
        {categories.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="list-outline" size={48} color={textColor} style={{ opacity: 0.5 }} />
            <Text style={[styles.emptyText, { color: textColor }]}>No categories found</Text>
            <Text style={[styles.emptySubtext, { color: textColor }]}>Create your first category to get started</Text>
          </View>
        ) : (
          sortedTasksByCategory.map(category => (
            <View key={category.id} style={styles.categorySection}>
              <View style={styles.categoryHeader}>
                <Ionicons name={category.icon as any} size={22} color={category.color} style={{ marginRight: 8 }} />
                <Text style={[styles.categoryTitle, { color: category.color }]}>
                  {category.name} ({category.tasks.length})
                </Text>
                <TouchableOpacity onPress={() => setCategoryMenuOpen(category.id)} style={{ padding: 4, marginLeft: 'auto' }}>
                  <Ionicons name="ellipsis-vertical" size={18} color={category.color} />
                </TouchableOpacity>
                {categoryMenuOpen === category.id && (
                  <TouchableOpacity
                    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99 }}
                    activeOpacity={1}
                    onPress={handleCategoryMenuOverlayPress}
                  >
                    <View style={{ position: 'absolute', right: 24, top: 36, backgroundColor: backgroundColor, borderRadius: 8, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2, zIndex: 100, minWidth: 120 }}>
                      <TouchableOpacity onPress={() => { /* TODO: Implement edit category */ setCategoryMenuOpen(null); }} style={{ padding: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' }}>
                        <Text style={{ color: textColor }}>Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDeleteCategory(category.id)} style={{ padding: 12 }}>
                        <Text style={{ color: '#F44336' }}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                )}
              </View>
              <View style={{ height: 4, backgroundColor: category.color + '33', borderRadius: 2, marginVertical: 12, marginHorizontal: 4 }} />
              
              {category.tasks.length === 0 ? (
                <View style={styles.emptyCategoryState}>
                  <View style={[styles.emptyCategoryIcon, { backgroundColor: category.color + '20' }]}>
                    <Ionicons name={category.icon as any} size={24} color={category.color} style={{ opacity: 0.7 }} />
                  </View>
                  <Text style={[styles.emptyCategoryText, { color: textColor }]}>No tasks yet</Text>
                  <Text style={[styles.emptyCategorySubtext, { color: textColor }]}>Add your first task to this category</Text>
                  <TouchableOpacity 
                    style={[styles.addTaskToCategoryBtn, { backgroundColor: category.color + '20', borderColor: category.color + '40' }]}
                    onPress={() => setShowAddTask(true)}
                  >
                    <Ionicons name="add" size={16} color={category.color} style={{ marginRight: 6 }} />
                    <Text style={[styles.addTaskToCategoryText, { color: category.color }]}>Add Task</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                category.tasks.map(task => (
                  <View key={task.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 8 }}>
                    <Ionicons name={task.icon as any} size={22} color={tintColor} style={{ marginRight: 12 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: textColor, fontWeight: '600', fontSize: 15 }}>{task.title}</Text>
                      <Text style={{ color: textColor, opacity: 0.7, fontSize: 12, marginTop: 2 }}>
                        {task.timeBudget} min • {task.frequency || 'Once'} for {(() => {
                          if (!task.allocation) return 'Once';
                          if (task.allocation.type === 'custom') {
                            return `${task.allocation.start.toLocaleDateString()} - ${task.allocation.end.toLocaleDateString()}`;
                          }
                          if (task.allocation.type === 'week') return '1 week';
                          if (task.allocation.type === 'month') return '1 month';
                          if (task.allocation.type === 'year') return '1 year';
                          return task.allocation.type;
                        })()}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={() => setTaskMenuOpen(task.id)} style={{ padding: 4 }}>
                      <Ionicons name="ellipsis-vertical" size={18} color={tintColor} />
                    </TouchableOpacity>
                    {taskMenuOpen === task.id && (
                      <TouchableOpacity
                        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99 }}
                        activeOpacity={1}
                        onPress={handleMenuOverlayPress}
                      >
                        <View style={{ position: 'absolute', right: 24, top: 36, backgroundColor: backgroundColor, borderRadius: 8, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2, zIndex: 100 }}>
                          <TouchableOpacity onPress={() => handleDeleteTask(task.id)} style={{ padding: 12 }}>
                            <Text style={{ color: '#F44336' }}>Delete</Text>
                          </TouchableOpacity>
                        </View>
                      </TouchableOpacity>
                    )}
                  </View>
                ))
              )}
            </View>
          ))
        )}
      </ScrollView>
      <Button
        title="Add Category"
        onPress={() => setShowAddCategoryModal(true)}
        variant="secondary"
        style={{ margin: 16, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 18, alignSelf: 'flex-end', minWidth: 0, width: 140 }}
        textStyle={{ fontSize: 14, fontWeight: '500' }}
      />

      {/* Add Task Modal */}
      <AddTaskModal
        visible={showAddTask}
        onClose={() => setShowAddTask(false)}
        onSubmit={(data) => {
          if (data.period === 'custom') {
            // Custom period not supported in modal, skip creation
            setShowAddTask(false);
            return;
          }
          addTask({
            title: data.name,
            description: '',
            category: data.category,
            priority: 'medium',
            timeBudget: parseInt(data.time) || 0,
            timeSpent: 0,
            isActive: false,
            isCompleted: false,
            tags: [],
            allocation: { type: data.period as 'week' | 'month' | 'year' },
            icon: data.icon,
            frequency: data.frequency,
          });
          setShowAddTask(false);
        }}
      />

      {/* Delete Confirmation Modal */}
      <Modal visible={showDeleteConfirm.visible} transparent animationType="fade">
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.18)', justifyContent: 'center', alignItems: 'center' }} activeOpacity={1} onPress={cancelDeleteTask}>
          <TouchableOpacity 
            style={{ backgroundColor: backgroundColor, borderRadius: 16, padding: 28, minWidth: 260, alignItems: 'center' }}
            activeOpacity={1}
            onPress={e => e.stopPropagation()} // Prevent closing when clicking inside modal
          >
            <Text style={{ color: textColor, fontWeight: 'bold', fontSize: 16, marginBottom: 16 }}>Delete Task?</Text>
            <Text style={{ color: textColor, fontSize: 14, marginBottom: 24 }}>Are you sure you want to delete this task?</Text>
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <Button title="Cancel" onPress={cancelDeleteTask} variant="outline" style={{ flex: 1 }} />
              <Button title="Delete" onPress={confirmDeleteTask} style={{ flex: 1, backgroundColor: '#F44336' }} textStyle={{ color: '#fff' }} />
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Delete Category Confirmation Modal */}
      <Modal visible={showDeleteCategoryConfirm.visible} transparent animationType="fade">
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.18)', justifyContent: 'center', alignItems: 'center' }} activeOpacity={1} onPress={cancelDeleteCategory}>
          <TouchableOpacity 
            style={{ backgroundColor: backgroundColor, borderRadius: 16, padding: 28, minWidth: 260, alignItems: 'center' }}
            activeOpacity={1}
            onPress={e => e.stopPropagation()} // Prevent closing when clicking inside modal
          >
            <Text style={{ color: textColor, fontWeight: 'bold', fontSize: 16, marginBottom: 16 }}>Delete Category?</Text>
            <Text style={{ color: textColor, fontSize: 14, marginBottom: 24 }}>Are you sure you want to delete this category? All tasks in this category will also be deleted.</Text>
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <Button title="Cancel" onPress={cancelDeleteCategory} variant="outline" style={{ flex: 1 }} />
              <Button title="Delete" onPress={confirmDeleteCategory} style={{ flex: 1, backgroundColor: '#F44336' }} textStyle={{ color: '#fff' }} />
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
      <AddCategoryModal
        visible={showAddCategoryModal}
        onClose={() => setShowAddCategoryModal(false)}
        onSubmit={handleAddCategorySubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  addTaskBtn: {
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 6,
    minWidth: 80,
    height: 32,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: 'center',
  },
  categorySection: {
    marginBottom: 32,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    marginLeft: 4,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  taskCard: {
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  taskCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taskName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  taskMeta: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  iconPicker: {
    padding: 8,
    borderRadius: 12,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
    marginTop: 8,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    marginTop: 2,
    backgroundColor: '#fff',
  },
  dropdownList: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  datePickerBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginRight: 8,
    marginBottom: 8,
  },
  createTaskBtn: {
    marginTop: 16,
    borderRadius: 20,
    paddingVertical: 12,
  },
  cancelBtn: {
    marginTop: 8,
    borderRadius: 20,
    paddingVertical: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    borderRadius: 16,
    minWidth: 300,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  taskInfoText: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  separator: {
    height: 1,
    marginVertical: 16,
    backgroundColor: '#E8E8E8',
  },
  modalScrollView: {
    flex: 1,
    width: '100%',
  },
  modalScrollContent: {
    padding: 24,
  },
  modalButtonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    width: '100%',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#FFE8E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontWeight: '600',
    fontSize: 14,
    color: '#E74C3C',
  },
  createTaskButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#E8F5E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createTaskButtonText: {
    fontWeight: '600',
    fontSize: 14,
    color: '#27AE60',
  },
  timePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    marginTop: 2,
  },
  emptyCategoryState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  emptyCategoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyCategoryText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  emptyCategorySubtext: {
    fontSize: 13,
    opacity: 0.6,
    textAlign: 'center',
    marginBottom: 16,
  },
  addTaskToCategoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  addTaskToCategoryText: {
    fontSize: 14,
    fontWeight: '500',
  },
}); 