export interface AnalyticsData {
  totalTimeSpent: number; // in minutes
  totalTasksCompleted: number;
  averageSessionLength: number; // in minutes
  productivityScore: number; // 0-100
  timeDistribution: TimeDistribution[];
  dailyProgress: DailyProgress[];
  weeklyProgress: WeeklyProgress[];
  monthlyProgress: MonthlyProgress[];
}

export interface TimeDistribution {
  category: string;
  timeSpent: number; // in minutes
  percentage: number;
  color: string;
}

export interface DailyProgress {
  date: string;
  timeSpent: number; // in minutes
  tasksCompleted: number;
  productivityScore: number;
}

export interface WeeklyProgress {
  week: string;
  totalTimeSpent: number; // in minutes
  averageDailyTime: number; // in minutes
  tasksCompleted: number;
  productivityScore: number;
}

export interface MonthlyProgress {
  month: string;
  totalTimeSpent: number; // in minutes
  averageDailyTime: number; // in minutes
  tasksCompleted: number;
  productivityScore: number;
}

export interface AnalyticsFilters {
  dateRange: {
    start: Date;
    end: Date;
  };
  categories?: string[];
  tasks?: string[];
}

export interface ProductivityInsight {
  type: 'positive' | 'negative' | 'neutral';
  title: string;
  description: string;
  metric: string;
  value: number;
  trend: 'up' | 'down' | 'stable';
} 