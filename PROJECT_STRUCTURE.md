# Project Structure Plan

## Directory Structure

```
allocator/
├── app/                          # Expo Router pages
│   ├── (auth)/                   # Authentication routes
│   │   ├── login.tsx
│   │   ├── signup.tsx
│   │   └── forgot-password.tsx
│   ├── (main)/                   # Main app routes
│   │   ├── _layout.tsx           # Main layout with drawer navigation
│   │   ├── tracker/              # Tracker section
│   │   │   ├── index.tsx
│   │   │   └── [taskId].tsx
│   │   ├── timeline/             # Timeline section
│   │   │   ├── index.tsx
│   │   │   └── [date].tsx
│   │   ├── analytics/            # Analytics section
│   │   │   ├── index.tsx
│   │   │   ├── reports.tsx
│   │   │   └── insights.tsx
│   │   └── tasks/                # Tasks section
│   │       ├── index.tsx
│   │       ├── create.tsx
│   │       └── [taskId].tsx
│   ├── settings/                 # Settings routes
│   │   ├── index.tsx
│   │   ├── profile.tsx
│   │   ├── export.tsx
│   │   └── help.tsx
│   └── _layout.tsx               # Root layout
├── components/                   # Reusable components
│   ├── ui/                       # Basic UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   └── Loading.tsx
│   ├── tracker/                  # Tracker-specific components
│   │   ├── Timer.tsx
│   │   ├── TaskCard.tsx
│   │   └── ProgressBar.tsx
│   ├── timeline/                 # Timeline-specific components
│   │   ├── TimelineView.tsx
│   │   ├── Calendar.tsx
│   │   └── TimeBlock.tsx
│   ├── analytics/                # Analytics-specific components
│   │   ├── Chart.tsx
│   │   ├── MetricsCard.tsx
│   │   └── InsightsCard.tsx
│   ├── tasks/                    # Task-specific components
│   │   ├── TaskList.tsx
│   │   ├── TaskForm.tsx
│   │   └── TaskItem.tsx
│   └── navigation/               # Navigation components
│       ├── DrawerContent.tsx
│       ├── TabBar.tsx
│       └── Header.tsx
├── hooks/                        # Custom hooks
│   ├── useAuth.ts
│   ├── useTimer.ts
│   ├── useTasks.ts
│   ├── useAnalytics.ts
│   └── useTheme.ts
├── services/                     # API and external services
│   ├── api.ts
│   ├── auth.ts
│   ├── storage.ts
│   └── notifications.ts
├── stores/                       # State management
│   ├── authStore.ts
│   ├── taskStore.ts
│   ├── timerStore.ts
│   └── analyticsStore.ts
├── types/                        # TypeScript type definitions
│   ├── auth.ts
│   ├── task.ts
│   ├── timer.ts
│   ├── analytics.ts
│   └── navigation.ts
├── utils/                        # Utility functions
│   ├── date.ts
│   ├── time.ts
│   ├── validation.ts
│   └── helpers.ts
├── constants/                    # App constants
│   ├── colors.ts
│   ├── theme.ts
│   ├── config.ts
│   └── api.ts
└── assets/                       # Static assets
    ├── images/
    ├── icons/
    └── fonts/
```

## Key Components Breakdown

### 1. Navigation Structure
- **Root Layout**: Handles authentication state and global providers
- **Auth Layout**: Login, signup, and password reset screens
- **Main Layout**: Drawer navigation with the 4 main sections
- **Section Layouts**: Tab navigation within each main section

### 2. State Management
- **Auth Store**: User authentication and profile data
- **Task Store**: Task CRUD operations and management
- **Timer Store**: Active timer state and background processing
- **Analytics Store**: Analytics data and calculations

### 3. Core Features Implementation
- **Timer**: Background timer with notifications
- **Task Management**: Full CRUD with categories and budgets
- **Timeline**: Calendar views with time block visualization
- **Analytics**: Charts and insights with data processing

### 4. Data Flow
```
User Action → Component → Hook → Store → Service → API/Storage
```

### 5. Authentication Flow
```
App Launch → Check Auth State → Show Auth/Main Layout
```

### 6. Timer Flow
```
Start Timer → Update Store → Background Process → Notifications → Update UI
```

## Implementation Phases

### Phase 1: Foundation (Week 1-2)
- [ ] Project setup and dependencies
- [ ] Basic navigation structure
- [ ] Authentication system
- [ ] Core UI components
- [ ] Basic state management

### Phase 2: Core Features (Week 3-4)
- [ ] Task management system
- [ ] Timer functionality
- [ ] Basic timeline view
- [ ] Local data storage

### Phase 3: Advanced Features (Week 5-6)
- [ ] Analytics and charts
- [ ] Advanced timeline features
- [ ] Export functionality
- [ ] Settings and preferences

### Phase 4: Polish & Testing (Week 7-8)
- [ ] UI/UX improvements
- [ ] Performance optimization
- [ ] Testing and bug fixes
- [ ] Documentation

## Technology Stack

### Core Dependencies
- **Navigation**: `@react-navigation/drawer`, `@react-navigation/bottom-tabs`
- **State Management**: Zustand or React Context + useReducer
- **UI Components**: React Native Paper or custom components
- **Charts**: React Native Chart Kit
- **Storage**: AsyncStorage + Cloud database
- **Authentication**: Firebase Auth or Supabase
- **Notifications**: Expo Notifications
- **Date/Time**: date-fns
- **Validation**: Zod
- **Icons**: @expo/vector-icons

### Development Tools
- **TypeScript**: For type safety
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Jest**: Unit testing
- **React Native Testing Library**: Component testing 