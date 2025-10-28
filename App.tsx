import React, { useState, useReducer, useCallback, useMemo, useEffect } from 'react';
import { INITIAL_STUDENTS, INITIAL_EVENTS, HOUSES } from './constants';
import type { Student, SportEvent, View, HouseName, Theme, AdminProfile } from './types';
import Dashboard from './components/Dashboard';
import StudentManagement from './components/StudentManagement';
import EventManagement from './components/EventManagement';
import HouseDashboard from './components/HouseDashboard';
import Profile from './components/Profile';
import { DashboardIcon, StudentsIcon, EventsIcon, HouseIcon, UserIcon, SettingsIcon, ProfileIcon } from './components/Icons';
import Card from './components/common/Card';

type State = {
  students: Student[];
  events: SportEvent[];
  adminProfile: AdminProfile;
};

type Action =
  | { type: 'ADD_STUDENT'; payload: Omit<Student, 'id' | 'createdAt' | 'updatedAt'> }
  | { type: 'ADD_STUDENTS_BULK'; payload: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>[] }
  | { type: 'UPDATE_STUDENT'; payload: Student }
  | { type: 'DELETE_STUDENT'; payload: string }
  | { type: 'DELETE_STUDENTS_BULK'; payload: string[] }
  | { type: 'ADD_EVENT'; payload: Omit<SportEvent, 'id' | 'createdAt' | 'updatedAt'> }
  | { type: 'UPDATE_EVENT'; payload: SportEvent }
  | { type: 'DELETE_EVENT'; payload: string }
  | { type: 'UPDATE_ADMIN_PROFILE'; payload: AdminProfile };

function appReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_STUDENT': {
      const now = new Date().toISOString();
      const newStudent: Student = {
        ...action.payload,
        id: `${now}-${Math.random()}`,
        createdAt: now,
        updatedAt: now,
      };
      return { ...state, students: [...state.students, newStudent] };
    }
    case 'ADD_STUDENTS_BULK': {
      const newStudents = action.payload.map(s => {
        const now = new Date().toISOString();
        return { ...s, id: `${now}-${Math.random()}`, createdAt: now, updatedAt: now };
      });
      return { ...state, students: [...state.students, ...newStudents] };
    }
    case 'UPDATE_STUDENT':
      return {
        ...state,
        students: state.students.map(s =>
          s.id === action.payload.id ? { ...action.payload, updatedAt: new Date().toISOString() } : s
        ),
      };
    case 'DELETE_STUDENT':
      return { ...state, students: state.students.filter(s => s.id !== action.payload) };
    case 'DELETE_STUDENTS_BULK':
        return { ...state, students: state.students.filter(s => !action.payload.includes(s.id)) };
    case 'ADD_EVENT': {
      const now = new Date().toISOString();
      const newEvent: SportEvent = {
        ...action.payload,
        id: `${now}-${Math.random()}`,
        createdAt: now,
        updatedAt: now,
        participants: [],
      };
      return { ...state, events: [...state.events, newEvent] };
    }
    case 'UPDATE_EVENT':
      return {
        ...state,
        events: state.events.map(e =>
          e.id === action.payload.id ? { ...action.payload, updatedAt: new Date().toISOString() } : e
        ),
      };
    case 'DELETE_EVENT':
      return { ...state, events: state.events.filter(e => e.id !== action.payload) };
    case 'UPDATE_ADMIN_PROFILE':
        return { ...state, adminProfile: action.payload };
    default:
      return state;
  }
}

const Header: React.FC<{ adminProfile: AdminProfile }> = ({ adminProfile }) => (
    <header className="bg-white dark:bg-gray-800 p-4 shadow-md flex justify-between items-center z-10 relative border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">SDA Sports</h1>
        <div className="flex items-center space-x-3">
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 hidden sm:block">{adminProfile.name}</span>
             {adminProfile.profilePictureUrl ? (
                <img src={adminProfile.profilePictureUrl} alt="Admin Profile" className="h-8 w-8 rounded-full object-cover" />
            ) : (
                <div className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                    <UserIcon />
                </div>
            )}
        </div>
    </header>
);

const Sidebar: React.FC<{ view: View; setView: (view: View) => void }> = ({ view, setView }) => {
    const navItemClasses = (currentView: View) => `flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors ${view === currentView ? 'bg-blue-600 text-white' : 'hover:bg-gray-700 text-gray-300'}`;

    return (
        <aside className="w-64 bg-gray-800 p-4 space-y-2 flex flex-col text-white">
            <nav className="flex-grow space-y-2">
                <div className={navItemClasses('dashboard')} onClick={() => setView('dashboard')}>
                    <DashboardIcon /> <span>Dashboard</span>
                </div>
                <div className={navItemClasses('students')} onClick={() => setView('students')}>
                    <StudentsIcon /> <span>Students</span>
                </div>
                <div className={navItemClasses('events')} onClick={() => setView('events')}>
                    <EventsIcon /> <span>Events</span>
                </div>
                
                <div className="pt-4">
                    <h3 className="text-gray-400 text-sm font-semibold uppercase px-3 mb-2">Houses</h3>
                    {HOUSES.map(house => (
                        <div key={house.name} className={navItemClasses(`house-${house.name.toLowerCase()}` as View)} onClick={() => setView(`house-${house.name.toLowerCase()}` as View)}>
                            <HouseIcon/> <span>{house.name}</span>
                        </div>
                    ))}
                </div>
            </nav>
            <div className="border-t border-gray-700 pt-2 space-y-1">
                 <div className={navItemClasses('profile')} onClick={() => setView('profile')}>
                    <ProfileIcon /> <span>Profile</span>
                </div>
                 <div className={navItemClasses('settings')} onClick={() => setView('settings')}>
                    <SettingsIcon /> <span>Settings</span>
                </div>
            </div>
        </aside>
    );
};

const Settings: React.FC<{theme: Theme, setTheme: (theme: Theme) => void, onResetData: () => void}> = ({theme, setTheme, onResetData}) => {
    
    const handleReset = () => {
        if (window.confirm('Are you sure you want to reset all application data? This action cannot be undone.')) {
            onResetData();
        }
    };

    return (
        <div className="p-8">
            <h1 className="text-4xl font-bold mb-8">Settings</h1>
            <Card className="max-w-md">
                <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">Appearance</h2>
                <div className="space-y-2">
                    <p className="text-gray-600 dark:text-gray-400">Choose a theme for the application.</p>
                    <div className="flex space-x-4 pt-2">
                        <button 
                            onClick={() => setTheme('light')} 
                            className={`px-6 py-2 rounded-md font-semibold ${theme === 'light' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'}`}
                        >
                            Light
                        </button>
                        <button 
                            onClick={() => setTheme('dark')} 
                            className={`px-6 py-2 rounded-md font-semibold ${theme === 'dark' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'}`}
                        >
                            Dark
                        </button>
                    </div>
                </div>
            </Card>
            <Card className="max-w-md mt-8">
                <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">Data Management</h2>
                <div className="space-y-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        All application data, including students, events, and profiles, is stored locally in your browser. 
                        Clearing your browser's site data will permanently delete this information.
                    </p>
                    <button 
                        onClick={handleReset} 
                        className="w-full px-6 py-2 rounded-md font-semibold bg-red-600 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-gray-800"
                    >
                        Reset Application Data
                    </button>
                </div>
            </Card>
        </div>
    )
}

const LOCAL_STORAGE_KEY = 'sda-sports-app-state';

function App() {
  const initializer = (): State => {
    try {
      const serializedState = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (serializedState === null) {
        return {
          students: INITIAL_STUDENTS,
          events: INITIAL_EVENTS,
          adminProfile: {
            name: 'Admin',
            email: 'admin@sdasports.com',
            profilePictureUrl: '',
          }
        };
      }
      return JSON.parse(serializedState);
    } catch (error) {
      console.error("Failed to load state from localStorage:", error);
      return {
        students: INITIAL_STUDENTS,
        events: INITIAL_EVENTS,
        adminProfile: {
            name: 'Admin',
            email: 'admin@sdasports.com',
            profilePictureUrl: '',
        }
      };
    }
  };

  const [state, dispatch] = useReducer(appReducer, undefined, initializer);

  useEffect(() => {
    try {
      const serializedState = JSON.stringify(state);
      localStorage.setItem(LOCAL_STORAGE_KEY, serializedState);
    } catch (error) {
      console.error("Failed to save state to localStorage:", error);
      alert("Could not save your changes. Your browser's storage might be full.");
    }
  }, [state]);

  const [view, setView] = useState<View>('dashboard');
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('sda-sports-theme');
    return (savedTheme === 'light' || savedTheme === 'dark') ? savedTheme : 'dark';
  });
  
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('sda-sports-theme', theme);
  }, [theme]);

  const handleResetData = useCallback(() => {
    try {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        localStorage.removeItem('sda-sports-theme');
        window.location.reload();
    } catch (error) {
        console.error("Failed to clear localStorage:", error);
        alert("Could not reset application data. Please try clearing your browser's site data manually.");
    }
  }, []);

  const renderView = useMemo(() => {
    const houseViewMatch = view.match(/^house-(yellow|blue|green|red)$/);
    if(houseViewMatch){
        const houseName = houseViewMatch[1].charAt(0).toUpperCase() + houseViewMatch[1].slice(1) as HouseName;
        return <HouseDashboard houseName={houseName} students={state.students} events={state.events} />;
    }

    switch (view) {
      case 'students':
        return <StudentManagement students={state.students} events={state.events} dispatch={dispatch} />;
      case 'events':
        return <EventManagement events={state.events} students={state.students} dispatch={dispatch} />;
      case 'settings':
        return <Settings theme={theme} setTheme={setTheme} onResetData={handleResetData} />;
      case 'profile':
        return <Profile adminProfile={state.adminProfile} dispatch={dispatch} />;
      case 'dashboard':
      default:
        return <Dashboard students={state.students} events={state.events} theme={theme} />;
    }
  }, [view, state.students, state.events, state.adminProfile, theme, handleResetData]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 transition-colors duration-300">
      <Header adminProfile={state.adminProfile}/>
      <div className="flex flex-1 overflow-hidden">
        <Sidebar view={view} setView={setView} />
        <main className="flex-1 overflow-y-auto">
          {renderView}
        </main>
      </div>
    </div>
  );
}

export default App;