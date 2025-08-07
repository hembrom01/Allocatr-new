export interface TimerState {
  isRunning: boolean;
  isPaused: boolean;
  currentTaskId: string | null;
  startTime: Date | null;
  pauseTime: Date | null;
  totalPausedTime: number; // in milliseconds
  elapsedTime: number; // in milliseconds
}

export interface TimerSession {
  id: string;
  taskId: string;
  startTime: Date;
  endTime?: Date;
  totalDuration: number; // in milliseconds
  pauseSessions: PauseSession[];
  notes?: string;
}

export interface PauseSession {
  startTime: Date;
  endTime: Date;
  duration: number; // in milliseconds
}

export interface TimerSettings {
  autoPauseOnInactivity: boolean;
  inactivityThreshold: number; // in minutes
  breakReminders: boolean;
  breakInterval: number; // in minutes
  breakDuration: number; // in minutes
  soundEnabled: boolean;
  vibrationEnabled: boolean;
} 