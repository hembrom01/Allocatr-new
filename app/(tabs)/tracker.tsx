import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import AddTaskModal from '../../components/AddTaskModal';
import { useTaskStore } from '../../stores/taskStore';
import { useTimerStore } from '../../stores/timerStore';

type AddButtonSlot = { id: 'add'; isAdd: true };
type GridItem = import('../../types/task').Task | AddButtonSlot;

export default function TrackerScreen() {
  const { isRunning, isPaused, currentTaskId, elapsedTime, startTime, totalPausedTime, startTimer, pauseTimer, resumeTimer, stopTimer } = useTimerStore();
  const { getTaskById, getFilteredTasks, categories } = useTaskStore();
  const router = useRouter();
  
  const colorScheme = useColorScheme() ?? 'light';
  const backgroundColor = Colors[colorScheme].backgroundPrimary;
  const textColor = Colors[colorScheme].text;
  const tintColor = Colors[colorScheme].tint;
  const surfaceColor = Colors[colorScheme].surface;
  const accentColor = Colors[colorScheme].accent;

  const [displayTime, setDisplayTime] = useState('00:00:00');
  const [showAddTask, setShowAddTask] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', icon: 'ios-checkmark-circle', category: '', timeHours: '', timeMinutes: '', period: 'day', customStart: new Date(), customEnd: new Date(), frequency: '' });

  const currentTask = currentTaskId ? getTaskById(currentTaskId) : null;
  const activeTasks = getFilteredTasks().filter(task => !task.isCompleted);

  const todayTasks = activeTasks.filter(task => isTaskScheduledForToday(task));

  const { width: windowWidth } = useWindowDimensions();

  const intervalRef = useRef<any>(null);

  useEffect(() => {
    if (isRunning && startTime) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        const now = new Date();
        const elapsed = now.getTime() - new Date(startTime).getTime() - (totalPausedTime || 0);
        const totalSeconds = Math.floor(elapsed / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        setDisplayTime(
          `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        );
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setDisplayTime('00:00:00');
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, isPaused, startTime, totalPausedTime]);

  const handleStartTimer = (taskId: string) => {
    startTimer(taskId);
  };

  const handlePauseResume = () => {
    if (isPaused) {
      resumeTimer();
    } else {
      pauseTimer();
    }
  };

  const handleStopTimer = () => {
    stopTimer();
  };

  function isTaskScheduledForToday(task: import('../../types/task').Task) {
    if (!task.allocation) return true;
    const today = new Date();
    if (task.allocation.type === 'custom') {
      return today >= new Date(task.allocation.start) && today <= new Date(task.allocation.end);
    }
    // For week/month/year, always show for now (can be improved)
    return true;
  }

  const getDisplayTime = () => {
    const totalSeconds = Math.floor(elapsedTime / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Helper to get category color by task
  function getCategoryColorForTask(task: import('../../types/task').Task) {
    const category = categories.find(cat => cat.name === task.category);
    return category ? category.color : '#FDF6E3';
  }

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <ScrollView style={styles.content}>
        {/* Ribbon Bar for Running Task */}
        {isRunning && currentTask && (
          <TouchableOpacity
            style={[
              styles.ribbonBar,
              {
                backgroundColor: surfaceColor,
                borderColor: accentColor,
                width: windowWidth - 40,
                alignSelf: 'center',
              },
            ]}
            onPress={handleStopTimer}
            activeOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel="Stop running task"
          >
            <Ionicons name={currentTask.icon as any} size={32} color={tintColor} style={{ marginRight: 16 }} />
            <Text style={[styles.ribbonText, { color: textColor }]} numberOfLines={1}>{currentTask.title}</Text>
            <Text style={[styles.ribbonTimer, { color: tintColor }]}>{displayTime}</Text>
          </TouchableOpacity>
        )}

        {/* Task Grid: 4 per row, always show Add Task button after last task */}
        <View style={styles.taskSection}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Today's Tasks</Text>
          <View style={styles.gridContainer}>
            {(() => {
              const rows: GridItem[][] = [];
              const allTasks: GridItem[] = [...todayTasks, { id: 'add', isAdd: true }];
              for (let i = 0; i < allTasks.length; i += 4) {
                rows.push(allTasks.slice(i, i + 4));
              }
              return rows.map((row, rowIdx) => (
                <View key={rowIdx} style={styles.gridRow}>
                  {row.map((task, idx) => {
                    if ('isAdd' in task && task.isAdd) {
                      return (
                        <TouchableOpacity
                          key="add-task"
                          style={[styles.taskSquare, styles.addTaskSquare, { backgroundColor: accentColor, borderColor: surfaceColor }]}
                          onPress={() => setShowAddTask(true)}
                          accessibilityRole="button"
                          accessibilityLabel="Add Task"
                          activeOpacity={0.8}
                        >
                          <Ionicons name="add" size={32} color={tintColor} />
                        </TouchableOpacity>
                      );
                    }
                    const realTask = task as import('../../types/task').Task;
                    const isActive = isRunning && currentTaskId === realTask.id;
                    const categoryColor = getCategoryColorForTask(realTask);
                    return (
                      <TouchableOpacity
                        key={realTask.id}
                        style={[
                          styles.taskSquare,
                          { backgroundColor: isActive ? categoryColor + '33' : categoryColor },
                          isActive ? styles.taskSquareActive : null,
                        ]}
                        onPress={() => {
                          if (isActive) handleStopTimer();
                          else handleStartTimer(realTask.id);
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={realTask.title}
                        activeOpacity={0.8}
                      >
                        <Ionicons name={realTask.icon as any} size={28} color={tintColor} />
                        <Text style={[styles.taskLabel, { color: textColor }]} numberOfLines={2}>{realTask.title}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ));
            })()}
          </View>
        </View>

        {/* Add Task Modal (minimal, for quick add) */}
        <AddTaskModal
          visible={showAddTask}
          onClose={() => setShowAddTask(false)}
          onSubmit={(data) => {
            if (data.period === 'custom') {
              setShowAddTask(false);
              return;
            }
            const { addTask } = useTaskStore.getState();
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
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 8,
  },
  header: {
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 40,
    padding: 20,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  timerDisplay: {
    fontSize: 48,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginBottom: 20,
  },
  currentTask: {
    alignItems: 'center',
    marginBottom: 20,
  },
  taskTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  taskCategory: {
    fontSize: 14,
    opacity: 0.8,
  },
  timerControls: {
    flexDirection: 'row',
    gap: 12,
  },
  controlButton: {
    minWidth: 100,
  },
  noTaskText: {
    fontSize: 16,
    opacity: 0.7,
    textAlign: 'center',
  },
  taskSection: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  noTasksText: {
    fontSize: 16,
    opacity: 0.7,
    textAlign: 'center',
    marginTop: 20,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
  },
  taskInfo: {
    flex: 1,
  },
  taskName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  taskDetails: {
    fontSize: 14,
    opacity: 0.7,
  },
  startButton: {
    minWidth: 80,
  },
  ribbonBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 22,
    marginBottom: 18,
    minWidth: 220,
    maxWidth: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  ribbonText: {
    flex: 1,
    fontWeight: '600',
    fontSize: 16,
    marginRight: 10,
  },
  ribbonTimer: {
    fontFamily: 'monospace',
    fontWeight: 'bold',
    fontSize: 16,
  },
  gridContainer: {
    flexDirection: 'column',
    gap: 0,
    marginTop: 16,
    marginBottom: 24,
    justifyContent: 'flex-start',
    paddingHorizontal: 12,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginBottom: 4,
  },
  taskSquare: {
    width: 68,
    height: 68,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 4,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  taskSquareActive: {
    borderWidth: 2,
    borderColor: '#B39DDB',
  },
  addTaskSquare: {
    borderStyle: 'dashed',
    borderWidth: 1.5,
  },
  taskLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
    textAlign: 'center',
  },
  separator: {
    height: 1,
    marginVertical: 4,
    backgroundColor: '#E8E8E8',
  },
}); 