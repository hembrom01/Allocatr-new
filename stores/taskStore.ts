import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Task, TaskCategory, TaskFilters } from '../types/task';

interface TaskState {
  tasks: Task[];
  categories: TaskCategory[];
  filters: TaskFilters;
  isLoading: boolean;
  error: string | null;
}

interface TaskStore extends TaskState {
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskActive: (id: string) => void;
  toggleTaskCompleted: (id: string) => void;
  addTimeToTask: (id: string, minutes: number) => void;
  addCategory: (category: Omit<TaskCategory, 'id'>) => void;
  updateCategory: (id: string, updates: Partial<TaskCategory>) => void;
  deleteCategory: (id: string) => void;
  setFilters: (filters: Partial<TaskFilters>) => void;
  clearFilters: () => void;
  getFilteredTasks: () => Task[];
  getTaskById: (id: string) => Task | undefined;
  getTasksByCategory: (categoryId: string) => Task[];
}

const defaultCategories: TaskCategory[] = [
  { id: '1', name: 'Work', color: '#A7C1A8', icon: 'briefcase-outline' },
  { id: '2', name: 'Home', color: '#D1D8BE', icon: 'home-outline' },
  { id: '3', name: 'Fitness', color: '#A7C1A8', icon: 'barbell-outline' },
  { id: '4', name: 'Shopping', color: '#EEEFE0', icon: 'cart-outline' },
  { id: '5', name: 'Study', color: '#D1D8BE', icon: 'book-outline' },
  { id: '6', name: 'Health', color: '#A7C1A8', icon: 'heart-outline' },
  { id: '7', name: 'Food', color: '#EEEFE0', icon: 'restaurant-outline' },
  { id: '8', name: 'Finance', color: '#D1D8BE', icon: 'cash-outline' },
  { id: '9', name: 'Travel', color: '#A7C1A8', icon: 'airplane-outline' },
  { id: '10', name: 'Event', color: '#EEEFE0', icon: 'calendar-outline' },
  { id: '11', name: 'Music', color: '#D1D8BE', icon: 'musical-notes-outline' },
  { id: '12', name: 'Movie', color: '#A7C1A8', icon: 'film-outline' },
  { id: '13', name: 'Pet', color: '#EEEFE0', icon: 'paw-outline' },
  { id: '14', name: 'Cleaning', color: '#D1D8BE', icon: 'water-outline' },
  { id: '15', name: 'Car', color: '#A7C1A8', icon: 'car-outline' },
  { id: '16', name: 'Game', color: '#EEEFE0', icon: 'game-controller-outline' },
  { id: '17', name: 'Meditate', color: '#D1D8BE', icon: 'leaf-outline' },
  { id: '18', name: 'Repair', color: '#A7C1A8', icon: 'construct-outline' },
  { id: '19', name: 'Meeting', color: '#EEEFE0', icon: 'people-outline' },
  { id: '20', name: 'Goal', color: '#D1D8BE', icon: 'checkmark-done-outline' },
];

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      categories: defaultCategories,
      filters: {},
      isLoading: false,
      error: null,

      addTask: (taskData) => {
        const newTask: Task = {
          ...taskData,
          id: Date.now().toString(),
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((state) => ({
          tasks: [...state.tasks, newTask],
        }));
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, ...updates, updatedAt: new Date() }
              : task
          ),
        }));
      },

      deleteTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
        }));
      },

      toggleTaskActive: (id) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, isActive: !task.isActive, updatedAt: new Date() }
              : task
          ),
        }));
      },

      toggleTaskCompleted: (id) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, isCompleted: !task.isCompleted, updatedAt: new Date() }
              : task
          ),
        }));
      },

      addTimeToTask: (id, minutes) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, timeSpent: task.timeSpent + minutes, updatedAt: new Date() }
              : task
          ),
        }));
      },

      addCategory: (categoryData) => {
        const newCategory: TaskCategory = {
          ...categoryData,
          id: Date.now().toString(),
        };
        set((state) => ({
          categories: [...state.categories, newCategory],
        }));
      },

      updateCategory: (id, updates) => {
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === id ? { ...category, ...updates } : category
          ),
        }));
      },

      deleteCategory: (id) => {
        set((state) => ({
          categories: state.categories.filter((category) => category.id !== id),
        }));
      },

      setFilters: (filters) => {
        set((state) => ({
          filters: { ...state.filters, ...filters },
        }));
      },

      clearFilters: () => {
        set({ filters: {} });
      },

      getFilteredTasks: () => {
        const { tasks, filters } = get();
        let filteredTasks = [...tasks];

        if (filters.category) {
          filteredTasks = filteredTasks.filter((task) => task.category === filters.category);
        }

        if (filters.priority) {
          filteredTasks = filteredTasks.filter((task) => task.priority === filters.priority);
        }

        if (filters.status) {
          if (filters.status === 'active') {
            filteredTasks = filteredTasks.filter((task) => task.isActive);
          } else if (filters.status === 'completed') {
            filteredTasks = filteredTasks.filter((task) => task.isCompleted);
          }
        }

        if (filters.dateRange) {
          filteredTasks = filteredTasks.filter((task) => {
            const taskDate = task.createdAt;
            return (
              taskDate >= filters.dateRange!.start && taskDate <= filters.dateRange!.end
            );
          });
        }

        return filteredTasks;
      },

      getTaskById: (id) => {
        const { tasks } = get();
        return tasks.find((task) => task.id === id);
      },

      getTasksByCategory: (categoryId) => {
        const { tasks } = get();
        return tasks.filter((task) => task.category === categoryId);
      },
    }),
    {
      name: 'task-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        tasks: state.tasks,
        categories: state.categories,
      }),
    }
  )
); 