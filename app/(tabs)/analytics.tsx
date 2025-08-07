import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { endOfMonth, endOfWeek, startOfMonth, startOfWeek, subMonths, subWeeks } from 'date-fns';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTaskStore } from '../../stores/taskStore';
import { useTimerStore } from '../../stores/timerStore';

type TimeRange = 'week' | 'month';

export default function AnalyticsScreen() {
  const [timeRange, setTimeRange] = useState<TimeRange>('week');
  const { getSessionsByDateRange, getTotalTimeForDate } = useTimerStore();
  const { getTaskById, categories, tasks } = useTaskStore();
  
  const colorScheme = useColorScheme() ?? 'light';
  const backgroundColor = Colors[colorScheme].backgroundPrimary;
  const textColor = Colors[colorScheme].text;
  const tintColor = Colors[colorScheme].tint;
  const surfaceColor = Colors[colorScheme].surface;
  const accentColor = Colors[colorScheme].accent;

  const getDateRange = () => {
    const now = new Date();
    if (timeRange === 'week') {
      return {
        start: startOfWeek(now, { weekStartsOn: 1 }),
        end: endOfWeek(now, { weekStartsOn: 1 }),
      };
    } else {
      return {
        start: startOfMonth(now),
        end: endOfMonth(now),
      };
    }
  };

  const getPreviousDateRange = () => {
    const now = new Date();
    if (timeRange === 'week') {
      const lastWeek = subWeeks(now, 1);
      return {
        start: startOfWeek(lastWeek, { weekStartsOn: 1 }),
        end: endOfWeek(lastWeek, { weekStartsOn: 1 }),
      };
    } else {
      const lastMonth = subMonths(now, 1);
      return {
        start: startOfMonth(lastMonth),
        end: endOfMonth(lastMonth),
      };
    }
  };

  const { start: currentStart, end: currentEnd } = getDateRange();
  const { start: previousStart, end: previousEnd } = getPreviousDateRange();

  const currentSessions = getSessionsByDateRange(currentStart, currentEnd);
  const previousSessions = getSessionsByDateRange(previousStart, previousEnd);

  const currentTotalTime = currentSessions.reduce((total, session) => total + session.totalDuration, 0) / 60000; // minutes
  const previousTotalTime = previousSessions.reduce((total, session) => total + session.totalDuration, 0) / 60000;

  const timeChange = currentTotalTime - previousTotalTime;
  const timeChangePercent = previousTotalTime > 0 ? (timeChange / previousTotalTime) * 100 : 0;

  const getCategoryBreakdown = () => {
    const categoryMap = new Map<string, number>();
    
    currentSessions.forEach(session => {
      const task = getTaskById(session.taskId);
      if (task) {
        const current = categoryMap.get(task.category) || 0;
        categoryMap.set(task.category, current + session.totalDuration / 60000);
      }
    });

    return Array.from(categoryMap.entries()).map(([category, time]) => ({
      category,
      time,
      percentage: (time / currentTotalTime) * 100,
    }));
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  const getProductivityScore = () => {
    // Simple productivity score based on time spent and task completion
    const completedTasks = currentSessions.length;
    const totalTasks = getTaskById.length; // This would need to be adjusted based on actual task count
    
    if (currentTotalTime === 0) return 0;
    
    // Score based on time spent (up to 8 hours = 100 points) and task completion
    const timeScore = Math.min((currentTotalTime / 480) * 100, 100);
    const completionScore = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    
    return Math.round((timeScore + completionScore) / 2);
  };

  const tasksForPeriod = tasks.filter((task: any) => isTaskInPeriod(task, currentStart, currentEnd));
  function isTaskInPeriod(task: any, start: Date, end: Date) {
    if (!task.allocation) return true;
    if (task.allocation.type === 'custom') {
      return new Date(task.allocation.start) <= end && new Date(task.allocation.end) >= start;
    }
    // For week/month/year, always show for now (can be improved)
    return true;
  }

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <View style={styles.timeRangeSelector}>
            <TouchableOpacity
              style={[
                styles.rangeButton,
                timeRange === 'week' && { backgroundColor: tintColor + '20' }
              ]}
              onPress={() => setTimeRange('week')}
            >
              <Text style={[
                styles.rangeButtonText,
                { color: timeRange === 'week' ? tintColor : textColor }
              ]}>
                Week
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.rangeButton,
                timeRange === 'month' && { backgroundColor: tintColor + '20' }
              ]}
              onPress={() => setTimeRange('month')}
            >
              <Text style={[
                styles.rangeButtonText,
                { color: timeRange === 'month' ? tintColor : textColor }
              ]}>
                Month
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Overview Cards */}
        <View style={styles.overviewSection}>
          <View style={[styles.overviewCard, { borderColor: tintColor }]}>
            <Text style={[styles.cardTitle, { color: textColor }]}>Total Time</Text>
            <Text style={[styles.cardValue, { color: textColor }]}>
              {formatTime(currentTotalTime)}
            </Text>
            <Text style={[
              styles.cardChange,
              { color: timeChange >= 0 ? '#4CAF50' : '#F44336' }
            ]}>
              {timeChange >= 0 ? '+' : ''}{formatTime(timeChange)} ({timeChangePercent >= 0 ? '+' : ''}{timeChangePercent.toFixed(1)}%)
            </Text>
          </View>

          <View style={[styles.overviewCard, { borderColor: tintColor }]}>
            <Text style={[styles.cardTitle, { color: textColor }]}>Sessions</Text>
            <Text style={[styles.cardValue, { color: textColor }]}>
              {currentSessions.length}
            </Text>
            <Text style={[styles.cardSubtitle, { color: textColor }]}>
              This {timeRange}
            </Text>
          </View>

          <View style={[styles.overviewCard, { borderColor: tintColor }]}>
            <Text style={[styles.cardTitle, { color: textColor }]}>Productivity</Text>
            <Text style={[styles.cardValue, { color: textColor }]}>
              {getProductivityScore()}%
            </Text>
            <Text style={[styles.cardSubtitle, { color: textColor }]}>
              Score
            </Text>
          </View>
        </View>

        {/* Category Breakdown */}
        <View style={styles.categorySection}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Time by Category</Text>
          
          {getCategoryBreakdown().length === 0 ? (
            <Text style={[styles.noDataText, { color: textColor }]}>
              No data available for this period
            </Text>
          ) : (
            getCategoryBreakdown().map((item, index) => (
              <View key={item.category} style={[styles.categoryItem, { borderColor: tintColor }]}>
                <View style={styles.categoryHeader}>
                  <Text style={[styles.categoryName, { color: textColor }]}>
                    {item.category}
                  </Text>
                  <Text style={[styles.categoryTime, { color: tintColor }]}>
                    {formatTime(item.time)}
                  </Text>
                </View>
                
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill,
                      { 
                        width: `${item.percentage}%`,
                        backgroundColor: tintColor
                      }
                    ]} 
                  />
                </View>
                
                <Text style={[styles.categoryPercentage, { color: textColor }]}>
                  {item.percentage.toFixed(1)}%
                </Text>
              </View>
            ))
          )}
        </View>

        {/* Insights */}
        <View style={styles.insightsSection}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Insights</Text>
          
          <View style={[styles.insightCard, { borderColor: tintColor }]}>
            <Text style={[styles.insightTitle, { color: textColor }]}>
              {timeChange >= 0 ? 'Great Progress!' : 'Room for Improvement'}
            </Text>
            <Text style={[styles.insightText, { color: textColor }]}>
              {timeChange >= 0 
                ? `You've tracked ${formatTime(Math.abs(timeChange))} more time than last ${timeRange}.`
                : `You've tracked ${formatTime(Math.abs(timeChange))} less time than last ${timeRange}.`
              }
            </Text>
          </View>

          {currentTotalTime > 0 && (
            <View style={[styles.insightCard, { borderColor: tintColor }]}>
              <Text style={[styles.insightTitle, { color: textColor }]}>
                Daily Average
              </Text>
              <Text style={[styles.insightText, { color: textColor }]}>
                {formatTime(currentTotalTime / (timeRange === 'week' ? 7 : 30))} per day
              </Text>
            </View>
          )}
        </View>

        <View style={{ marginTop: 24 }}>
          <Text style={[styles.sectionTitle, { color: textColor, marginBottom: 12 }]}>Tasks This Period</Text>
          {tasksForPeriod.length === 0 ? (
            <Text style={{ color: textColor, opacity: 0.7 }}>No tasks scheduled for this period.</Text>
          ) : (
            tasksForPeriod.map(task => (
              <View key={task.id} style={{ backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 14, padding: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Ionicons name={task.icon as any} size={28} color={tintColor} style={{ marginRight: 10 }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: textColor, fontWeight: '600', fontSize: 16 }}>{task.title}</Text>
                  <Text style={{ color: textColor, opacity: 0.7, fontSize: 12 }}>{task.allocation?.type === 'custom' ? `${task.allocation.start.toLocaleDateString()} - ${task.allocation.end.toLocaleDateString()}` : task.allocation?.type}</Text>
                  <View style={{ height: 6, backgroundColor: 'rgba(0,0,0,0.08)', borderRadius: 3, marginTop: 6 }}>
                    <View style={{ height: 6, borderRadius: 3, backgroundColor: tintColor, width: `${Math.min((task.timeSpent / task.timeBudget) * 100, 100)}%` }} />
                  </View>
                  <Text style={{ color: textColor, fontSize: 12, marginTop: 2 }}>{task.timeSpent} / {task.timeBudget} min</Text>
                </View>
              </View>
            ))
          )}
        </View>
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
    marginBottom: 16,
  },
  separator: {
    height: 1,
    marginBottom: 16,
    backgroundColor: '#E8E8E8',
  },
  timeRangeSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 8,
    padding: 4,
  },
  rangeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  rangeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  overviewSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  overviewCard: {
    flex: 1,
    padding: 16,
    marginHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 8,
    opacity: 0.8,
  },
  cardValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  cardChange: {
    fontSize: 12,
    fontWeight: '500',
  },
  cardSubtitle: {
    fontSize: 12,
    opacity: 0.7,
  },
  categorySection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  noDataText: {
    fontSize: 16,
    opacity: 0.7,
    textAlign: 'center',
    marginTop: 20,
  },
  categoryItem: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
  },
  categoryTime: {
    fontSize: 14,
    fontWeight: '500',
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 3,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  categoryPercentage: {
    fontSize: 12,
    opacity: 0.7,
  },
  insightsSection: {
    marginBottom: 30,
  },
  insightCard: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  insightText: {
    fontSize: 14,
    opacity: 0.8,
    lineHeight: 20,
  },
}); 