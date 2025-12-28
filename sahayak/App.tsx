
import React, { useState, useEffect } from 'react';
import { User, UserType, Task, TaskStatus } from './types';
import { storage } from './services/storage';
import CustomerDashboard from './components/CustomerDashboard';
import ProviderDashboard from './components/ProviderDashboard';
import Login from './components/Login';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load existing user session or tasks
    const allTasks = storage.getTasks();
    setTasks(allTasks);
    setIsLoading(false);
  }, []);

  const handleLogin = (user: User) => {
    storage.saveUser(user);
    setCurrentUser(user);
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const refreshTasks = () => {
    setTasks(storage.getTasks());
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col max-w-md mx-auto shadow-xl ring-1 ring-slate-200">
      <header className="bg-white border-b px-4 py-3 flex justify-between items-center sticky top-0 z-10">
        <div>
          <h1 className="text-xl font-bold text-indigo-700">Sahayak</h1>
          <p className="text-xs text-slate-500 font-medium">LUCKNOW CITY</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full font-bold">
            {currentUser.name.split(' ')[0]}
          </span>
          <button 
            onClick={logout}
            className="text-slate-400 hover:text-red-500"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-20">
        {currentUser.type === UserType.CUSTOMER ? (
          <CustomerDashboard 
            user={currentUser} 
            tasks={tasks.filter(t => t.customerId === currentUser.id)} 
            onTaskUpdate={refreshTasks} 
          />
        ) : (
          <ProviderDashboard 
            user={currentUser} 
            tasks={tasks} 
            onTaskUpdate={refreshTasks} 
          />
        )}
      </main>

      <nav className="fixed bottom-0 w-full max-w-md bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-indigo-600">
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
          </svg>
          <span className="text-[10px] font-bold mt-1 uppercase">Home</span>
        </button>
        <button className="flex flex-col items-center text-slate-400">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-[10px] font-bold mt-1 uppercase">History</span>
        </button>
        <button className="flex flex-col items-center text-slate-400">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span className="text-[10px] font-bold mt-1 uppercase">Profile</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
