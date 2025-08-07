import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { TimerSession, TimerSettings, TimerState } from '../types/timer';

interface ExtendedTimerState extends TimerState {
  sessions: TimerSession[];
  settings: TimerSettings;
}

interface TimerStore extends ExtendedTimerState {
  startTimer: (taskId: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => void;
  updateElapsedTime: (time: number) => void;
  addSession: (session: Omit<TimerSession, 'id'>) => void;
  getCurrentSession: () => TimerSession | null;
  getSessionsByTask: (taskId: string) => TimerSession[];
  getSessionsByDateRange: (startDate: Date, endDate: Date) => TimerSession[];
  getTotalTimeForTask: (taskId: string) => number;
  getTotalTimeForDate: (date: Date) => number;
  updateSettings: (settings: Partial<TimerSettings>) => void;
}

const defaultSettings: TimerSettings = {
  autoPauseOnInactivity: true,
  inactivityThreshold: 5, // 5 minutes
  breakReminders: true,
  breakInterval: 25, // 25 minutes (Pomodoro)
  breakDuration: 5, // 5 minutes
  soundEnabled: true,
  vibrationEnabled: true,
};

export const useTimerStore = create<TimerStore>()(
  persist(
    (set, get) => ({
      isRunning: false,
      isPaused: false,
      currentTaskId: null,
      startTime: null,
      pauseTime: null,
      totalPausedTime: 0,
      elapsedTime: 0,
      sessions: [],
      settings: defaultSettings,

      startTimer: (taskId: string) => {
        const now = new Date();
        set({
          isRunning: true,
          isPaused: false,
          currentTaskId: taskId,
          startTime: now,
          pauseTime: null,
          totalPausedTime: 0,
          elapsedTime: 0,
        });
      },

      pauseTimer: () => {
        const { startTime, pauseTime, totalPausedTime } = get();
        if (startTime && !pauseTime) {
          const now = new Date();
          const currentPauseTime = now.getTime() - startTime.getTime() - totalPausedTime;
          set({
            isPaused: true,
            pauseTime: now,
            totalPausedTime: totalPausedTime + currentPauseTime,
          });
        }
      },

      resumeTimer: () => {
        const { pauseTime } = get();
        if (pauseTime) {
          set({
            isPaused: false,
            pauseTime: null,
          });
        }
      },

      stopTimer: () => {
        const { currentTaskId, startTime, totalPausedTime, elapsedTime } = get();
        if (currentTaskId && startTime) {
          const now = new Date();
          const totalDuration = now.getTime() - startTime.getTime() - totalPausedTime;
          
          const session: TimerSession = {
            id: Date.now().toString(),
            taskId: currentTaskId,
            startTime: startTime,
            endTime: now,
            totalDuration: totalDuration,
            pauseSessions: [], // TODO: Track pause sessions
          };

          set((state) => ({
            sessions: [...state.sessions, session],
            isRunning: false,
            isPaused: false,
            currentTaskId: null,
            startTime: null,
            pauseTime: null,
            totalPausedTime: 0,
            elapsedTime: 0,
          }));
        }
      },

      updateElapsedTime: (time: number) => {
        set({ elapsedTime: time });
      },

      addSession: (sessionData) => {
        const session: TimerSession = {
          ...sessionData,
          id: Date.now().toString(),
        };
        set((state) => ({
          sessions: [...state.sessions, session],
        }));
      },

      getCurrentSession: () => {
        const { currentTaskId, startTime, totalPausedTime, elapsedTime } = get();
        if (!currentTaskId || !startTime) return null;

        return {
          id: 'current',
          taskId: currentTaskId,
          startTime: startTime,
          totalDuration: elapsedTime,
          pauseSessions: [],
        };
      },

      getSessionsByTask: (taskId: string) => {
        const { sessions } = get();
        return sessions.filter((session: TimerSession) => session.taskId === taskId);
      },

      getSessionsByDateRange: (startDate: Date, endDate: Date) => {
        const { sessions } = get();
        return sessions.filter((session: TimerSession) => {
          const sessionDate = session.startTime;
          return sessionDate >= startDate && sessionDate <= endDate;
        });
      },

      getTotalTimeForTask: (taskId: string) => {
        const { sessions } = get();
        return sessions
          .filter((session: TimerSession) => session.taskId === taskId)
          .reduce((total: number, session: TimerSession) => total + session.totalDuration, 0);
      },

      getTotalTimeForDate: (date: Date) => {
        const { sessions } = get();
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        return sessions
          .filter((session: TimerSession) => {
            const sessionDate = session.startTime;
            return sessionDate >= startOfDay && sessionDate <= endOfDay;
          })
          .reduce((total: number, session: TimerSession) => total + session.totalDuration, 0);
      },

      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        }));
      },
    }),
    {
      name: 'timer-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        sessions: state.sessions,
        settings: state.settings,
      }),
    }
  )
); 