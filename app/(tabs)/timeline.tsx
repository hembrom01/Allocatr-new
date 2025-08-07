import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useTaskStore } from '@/stores/taskStore';
import { useTimerStore } from '@/stores/timerStore';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { addWeeks, eachDayOfInterval, endOfWeek, format, isSameDay, startOfWeek, subWeeks } from 'date-fns';
import React, { useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';

export default function TimelineScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const backgroundColor = Colors[colorScheme].backgroundPrimary;
  const textColor = Colors[colorScheme].text;
  const tintColor = Colors[colorScheme].tint;
  const surfaceColor = Colors[colorScheme].surface;
  const accentColor = Colors[colorScheme].accent;
  const { width: windowWidth } = useWindowDimensions();

  const { getTaskById } = useTaskStore();
  const { sessions } = useTimerStore();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Helper function to get category color
  const getCategoryColor = (category: string) => {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#FFD700', '#A259FF', '#FF6F91'];
    const index = category.length % colors.length;
    return colors[index];
  };

  // Get week dates for navigation
  const getWeekDates = () => {
    const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: weekStart, end: weekEnd });
  };

  // Week navigation
  const goToPreviousWeek = () => setCurrentWeek(prev => subWeeks(prev, 1));
  const goToNextWeek = () => setCurrentWeek(prev => addWeeks(prev, 1));

  // Get sessions for selected date
  const getSessionsForDate = (date: Date) => {
    return sessions.filter(session => isSameDay(new Date(session.startTime), date));
  };

  // Get sessions for week
  const getSessionsForWeek = () => {
    const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
    
    return weekDays.map(day => ({
      date: day,
      sessions: getSessionsForDate(day),
      totalTime: getSessionsForDate(day).reduce((total, session) => total + session.totalDuration, 0) / 60000
    }));
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatTimeShort = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return hours > 0 ? `${hours}h` : `${mins}m`;
  };

  // Calculate daily time distribution for pie chart
  const dailyTimeDistribution = useMemo(() => {
    const daySessions = getSessionsForDate(selectedDate);
    const totalTracked = daySessions.reduce((total, session) => total + session.totalDuration, 0) / 60000;
    const totalAllocated = 24 * 60; // 24 hours in minutes
    const untrackedTime = Math.max(0, totalAllocated - totalTracked);

    const taskDistribution = daySessions.reduce((acc, session) => {
      const task = getTaskById(session.taskId);
      const taskName = task?.title || 'Unknown Task';
      const taskTime = session.totalDuration / 60000;
      
      if (acc[taskName]) {
        acc[taskName].time += taskTime;
      } else {
        acc[taskName] = {
          time: taskTime,
          color: task?.category ? getCategoryColor(task.category) : '#888',
          icon: task?.icon || 'help-circle'
        };
      }
      return acc;
    }, {} as Record<string, { time: number; color: string; icon: string }>);

    const distribution = Object.entries(taskDistribution).map(([name, data]) => ({
      name,
      time: data.time,
      percentage: (data.time / totalAllocated) * 100,
      color: data.color,
      icon: data.icon
    }));

    if (untrackedTime > 0) {
      distribution.push({
        name: 'Untracked Time',
        time: untrackedTime,
        percentage: (untrackedTime / totalAllocated) * 100,
        color: '#F0F0F0',
        icon: 'time-outline'
      });
    }

    return distribution;
  }, [selectedDate, sessions, getTaskById]);

  // Weekly activity data
  const weeklyData = useMemo(() => {
    return getSessionsForWeek().map(day => ({
      date: day.date,
      totalHours: day.totalTime / 60,
      formattedDate: format(day.date, 'EEE')
    }));
  }, [selectedDate]);

  // Calculate total time summary
  const totalTimeSummary = useMemo(() => {
    const daySessions = getSessionsForDate(selectedDate);
    const totalTracked = daySessions.reduce((total, session) => total + session.totalDuration, 0) / 60000;
    const totalAllocated = 24 * 60; // 24 hours
    const completionPercentage = (totalTracked / totalAllocated) * 100;
    
    return {
      totalTracked,
      totalAllocated,
      completionPercentage
    };
  }, [selectedDate, sessions]);

  // Date picker handler
  const handleDateChange = (event: any, date?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (date) {
      setSelectedDate(date);
      setCurrentWeek(date);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      {/* Sticky Header - Date Navigation */}
      <View style={[styles.stickyHeader, { backgroundColor }]}>
        <View style={styles.headerContent}>
          <View style={styles.headerRow}>
            <TouchableOpacity style={styles.dateButtonMain} onPress={() => setShowDatePicker(true)}>
              <Ionicons name="calendar-outline" size={16} color={tintColor} style={{ marginRight: 4 }} />
              <Text style={[styles.dateButtonMainText, { color: tintColor }]}>{format(selectedDate, 'MMM d, yyyy')}</Text>
            </TouchableOpacity>
          </View>
          <View style={[styles.separator, { backgroundColor: tintColor }]} />
          <View style={styles.weekNavigation}>
            <TouchableOpacity onPress={goToPreviousWeek} style={styles.weekArrow}>
              <Ionicons name="chevron-back" size={20} color={tintColor} />
            </TouchableOpacity>
            <View style={styles.weekDates}>
              {getWeekDates().map((date) => (
                <TouchableOpacity
                  key={date.toISOString()}
                  onPress={() => setSelectedDate(date)}
                  style={[
                    styles.dateButton,
                    isSameDay(date, selectedDate) && { backgroundColor: tintColor + '20', borderColor: tintColor }
                  ]}
                >
                  <Text style={[
                    styles.dateButtonText,
                    { color: isSameDay(date, selectedDate) ? tintColor : textColor }
                  ]}>
                    {format(date, 'EEE')}
                  </Text>
                  <Text style={[
                    styles.dateButtonDay,
                    { color: isSameDay(date, selectedDate) ? tintColor : textColor }
                  ]}>
                    {format(date, 'd')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity onPress={goToNextWeek} style={styles.weekArrow}>
              <Ionicons name="chevron-forward" size={20} color={tintColor} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      {/* Date Picker Modal */}
      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={handleDateChange}
        />
      )}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Section: Time Breakdown (Pie Chart) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Time Breakdown</Text>
          <View style={styles.pieChartContainer}>
            {dailyTimeDistribution.length === 0 ? (
              <View style={styles.emptyChart}>
                <Ionicons name="pie-chart-outline" size={48} color={textColor} style={{ opacity: 0.5 }} />
                <Text style={[styles.emptyChartText, { color: textColor }]}>No data available</Text>
              </View>
            ) : (
              <View style={styles.pieChartContent}>
                <View style={styles.pieChart}>
                  <View style={styles.pieChartCircle}>
                    {dailyTimeDistribution.map((slice, index) => (
                      <View
                        key={slice.name}
                        style={[
                          styles.pieSlice,
                          {
                            backgroundColor: slice.color,
                            transform: [{ rotate: `${(index * 360) / dailyTimeDistribution.length}deg` }]
                          }
                        ]}
                      />
                    ))}
                  </View>
                </View>
                <View style={styles.legend}>
                  {dailyTimeDistribution.map(slice => (
                    <View key={slice.name} style={styles.legendItem}>
                      <View style={[styles.legendSquare, { backgroundColor: slice.color }]} />
                      <View style={styles.legendTextContainer}>
                        <Text style={[styles.legendText, { color: textColor }]}>
                          {slice.name}
                        </Text>
                        <Text style={[styles.legendPercentage, { color: textColor }]}>
                          {slice.percentage.toFixed(1)}%
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </View>
        {/* Section: Weekly Activity (Line Chart) */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Weekly Activity</Text>
          <View style={styles.lineChartContainer}>
            <View style={styles.lineChart}>
              {weeklyData.map((day, index) => (
                <View key={day.date.toISOString()} style={styles.chartPoint}>
                  <View 
                    style={[
                      styles.point, 
                      { 
                        backgroundColor: isSameDay(day.date, selectedDate) ? tintColor : '#E0E0E0',
                        borderColor: isSameDay(day.date, selectedDate) ? tintColor : '#E0E0E0'
                      }
                    ]} 
                  />
                  <Text style={[styles.pointLabel, { color: textColor }]}>
                    {day.formattedDate}
                  </Text>
                  <Text style={[styles.pointValue, { color: textColor }]}>
                    {formatTimeShort(day.totalHours * 60)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
        {/* Section: Daily Summary */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Daily Summary</Text>
          <View style={[styles.summaryCard, { borderColor: tintColor }]}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Ionicons name="time" size={24} color={tintColor} />
                <View style={styles.summaryTextContainer}>
                  <Text style={[styles.summaryLabel, { color: textColor }]}>Total Time Tracked</Text>
                  <Text style={[styles.summaryValue, { color: textColor }]}>
                    {formatTime(totalTimeSummary.totalTracked)}
                  </Text>
                </View>
              </View>
              <View style={styles.summaryItem}>
                <Ionicons name="checkmark-circle" size={24} color={tintColor} />
                <View style={styles.summaryTextContainer}>
                  <Text style={[styles.summaryLabel, { color: textColor }]}>% of Allocated Time</Text>
                  <Text style={[styles.summaryValue, { color: textColor }]}>
                    {totalTimeSummary.completionPercentage.toFixed(1)}%
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
        {/* Section: Daily Logs */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Tracked Sessions</Text>
          <View style={[styles.logsContainer, { borderColor: tintColor }]}>
            <ScrollView style={styles.logsScrollView} showsVerticalScrollIndicator={false}>
              {(() => {
                const daySessions = getSessionsForDate(selectedDate);
                if (daySessions.length === 0) {
                  return (
                    <View style={styles.emptyState}>
                      <Ionicons name="time-outline" size={48} color={textColor} style={{ opacity: 0.5 }} />
                      <Text style={[styles.emptyText, { color: textColor }]}>No sessions tracked</Text>
                      <Text style={[styles.emptySubtext, { color: textColor }]}>
                        Start tracking time to see your daily sessions
                      </Text>
                    </View>
                  );
                }
                return daySessions.map((session, index) => {
                  const task = getTaskById(session.taskId);
                  const startTime = format(new Date(session.startTime), 'HH:mm');
                  const endTime = session.endTime ? format(new Date(session.endTime), 'HH:mm') : 'Ongoing';
                  const duration = session.totalDuration / 60000;
                  return (
                    <View key={session.id} style={styles.sessionItem}>
                      {/* Left: Task icon with category color */}
                      <View style={[styles.taskIcon, { backgroundColor: task?.category ? getCategoryColor(task.category) + '20' : '#F0F0F0' }]}>
                        <Ionicons 
                          name={task?.icon as any || 'help-circle'} 
                          size={16} 
                          color={task?.category ? getCategoryColor(task.category) : '#888'} 
                        />
                      </View>
                      {/* Center: Task name and time range */}
                      <View style={styles.taskInfo}>
                        <Text style={[styles.taskName, { color: textColor }]}>
                          {task?.title || 'Unknown Task'}
                        </Text>
                        <Text style={[styles.timeRange, { color: textColor }]}>
                          {startTime} – {endTime}
                        </Text>
                      </View>
                      {/* Right: Duration */}
                      <View style={styles.durationContainer}>
                        <Text style={[styles.duration, { color: textColor }]}>
                          {formatTime(duration)}
                        </Text>
                      </View>
                    </View>
                  );
                });
              })()}
            </ScrollView>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  stickyHeader: {
    paddingTop: 8,
  },
  headerContent: {
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginRight: 8,
  },
  dateButtonMain: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  dateButtonMainText: {
    fontSize: 14,
    fontWeight: '600',
  },
  separator: {
    height: 1,
    marginVertical: 8,
  },
  weekNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 0,
    marginBottom: 2,
  },
  weekArrow: {
    padding: 6,
    borderRadius: 8,
  },
  weekDates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 0,
    maxWidth: '100%',
  },
  dateButton: {
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
    minWidth: 32,
    alignItems: 'center',
    marginHorizontal: 0,
  },
  dateButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateButtonDay: {
    fontSize: 10,
    fontWeight: '500',
    opacity: 0.8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  pieChartContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
    borderRadius: 16,
    padding: 32,
    minHeight: 320,
  },
  emptyChart: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyChartText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 12,
    opacity: 0.8,
  },
  pieChartContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 24,
  },
  pieChart: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  pieChartCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#F0F0F0',
    position: 'relative',
    overflow: 'hidden',
  },
  pieSlice: {
    position: 'absolute',
    width: '50%',
    height: '50%',
    top: 0,
    left: '50%',
    transformOrigin: '0% 100%',
    borderRadius: 0,
  },
  legend: {
    flexShrink: 1,
    marginLeft: 0,
    minWidth: 80,
    maxWidth: 120,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  legendSquare: {
    width: 10,
    height: 10,
    borderRadius: 2,
    marginRight: 6,
  },
  legendTextContainer: {
    flex: 1,
  },
  legendText: {
    fontSize: 10,
    fontWeight: '500',
    marginBottom: 1,
  },
  legendPercentage: {
    fontSize: 9,
    fontWeight: '400',
    opacity: 0.7,
  },
  lineChartContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
    borderRadius: 16,
    padding: 20,
    minHeight: 200,
  },
  lineChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    paddingTop: 20,
  },
  chartPoint: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  point: {
    width: 20,
    borderRadius: 10,
    marginBottom: 8,
    minHeight: 4,
  },
  pointLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  pointValue: {
    fontSize: 10,
    fontWeight: '500',
    opacity: 0.8,
  },
  summaryCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
    borderRadius: 16,
    padding: 20,
    minHeight: 120,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryTextContainer: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.7,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
  },
  logsContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.02)',
    borderRadius: 16,
    borderWidth: 1,
    maxHeight: 300,
  },
  logsScrollView: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 12,
    opacity: 0.8,
  },
  emptySubtext: {
    fontSize: 14,
    fontWeight: '400',
    marginTop: 4,
    opacity: 0.6,
    textAlign: 'center',
  },
  sessionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  taskIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskInfo: {
    flexDirection: 'column',
    flex: 1,
    marginLeft: 12,
  },
  taskName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  timeRange: {
    fontSize: 14,
    opacity: 0.8,
    fontWeight: '500',
  },
  durationContainer: {
    alignItems: 'flex-end',
  },
  duration: {
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.8,
  },
}); 