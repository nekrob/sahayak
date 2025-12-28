
import React, { useState, useEffect } from 'react';
import { User, Task, TaskStatus, ServiceCategory, Notification } from '../types';
import { storage } from '../services/storage';
import { CategoryIcons } from '../constants';

interface ProviderDashboardProps {
  user: User;
  tasks: Task[];
  onTaskUpdate: () => void;
}

const ProviderDashboard: React.FC<ProviderDashboardProps> = ({ user, tasks, onTaskUpdate }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  
  const availableTasks = tasks.filter(t => t.status === TaskStatus.COMMISSION_PAID);
  const myAcceptedTasks = tasks.filter(t => t.providerId === user.id);
  const totalEarnings = myAcceptedTasks
    .filter(t => t.status === TaskStatus.COMPLETED)
    .reduce((sum, t) => sum + t.price, 0);

  useEffect(() => {
    setNotifications(storage.getNotifications(user.id).sort((a,b) => b.timestamp - a.timestamp));
  }, [tasks, user.id]);

  const handleAccept = (task: Task) => {
    const updatedTask = { 
      ...task, 
      status: TaskStatus.ACCEPTED, 
      providerId: user.id 
    };
    storage.saveTask(updatedTask);
    storage.addNotification(task.customerId, `A worker has accepted your job: ${task.title}`);
    onTaskUpdate();
  };

  const handleComplete = (task: Task) => {
    const updatedTask = { ...task, status: TaskStatus.COMPLETED };
    storage.saveTask(updatedTask);
    storage.addNotification(task.customerId, `Job marked as completed: ${task.title}`);
    onTaskUpdate();
  };

  return (
    <div className="p-4 space-y-6">
      {/* Header with Notifications */}
      <div className="flex justify-between items-center px-2">
        <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter">My Dashboard</h2>
        <button 
          onClick={() => setShowNotifs(!showNotifs)}
          className="relative p-2 bg-white rounded-xl shadow-sm border border-slate-100"
        >
          <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          {notifications.some(n => !n.isRead) && (
            <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
          )}
        </button>
      </div>

      {showNotifs && (
        <div className="bg-white rounded-3xl p-4 shadow-xl border border-indigo-50 animate-slide-up">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3 px-2">Recent Notifications</h3>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
            {notifications.length === 0 ? (
              <p className="text-center py-6 text-slate-300 font-bold uppercase text-[10px]">No notifications yet</p>
            ) : (
              notifications.map(n => (
                <div key={n.id} className="bg-indigo-50/50 p-3 rounded-2xl border-l-4 border-indigo-600">
                  <p className="text-xs font-bold text-slate-800 leading-tight">{n.message}</p>
                  <p className="text-[8px] font-black text-indigo-400 mt-1 uppercase">{new Date(n.timestamp).toLocaleTimeString()}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Earnings Overview */}
      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[40px] p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-10">
          {CategoryIcons[user.primaryCategory || ServiceCategory.MISC]}
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-200 mb-1">Today's Cash</p>
        <div className="text-5xl font-black italic tracking-tighter">₹{totalEarnings}</div>
        
        <div className="mt-8 pt-6 border-t border-white/10 flex justify-between items-end">
          <div>
            <p className="text-[9px] font-black text-indigo-200 uppercase tracking-widest">Rate</p>
            <p className="text-xl font-black tracking-tighter italic">₹{user.hourlyRate}/hr</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] font-black text-indigo-200 uppercase tracking-widest">Service</p>
            <p className="text-sm font-black uppercase tracking-widest">{user.primaryCategory}</p>
          </div>
        </div>
      </div>

      {/* Your Current Work */}
      {myAcceptedTasks.some(t => t.status === TaskStatus.ACCEPTED) && (
        <section>
          <h2 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2 tracking-tighter uppercase">
            <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
            Assigned Jobs
          </h2>
          {myAcceptedTasks.filter(t => t.status === TaskStatus.ACCEPTED).map(task => (
            <div key={task.id} className="bg-white border-2 border-indigo-100 rounded-[35px] p-6 shadow-md">
              <div className="flex gap-5">
                <div className="bg-indigo-50 text-indigo-600 p-4 rounded-3xl h-fit">
                   {CategoryIcons[task.category]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="bg-emerald-100 text-emerald-700 text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest">📍 {task.location}</span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none mt-1">{task.simpleSummary || task.title}</h3>
                  <p className="text-slate-500 font-bold text-sm mt-3 leading-snug">{task.description}</p>
                </div>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4">
                 <a href={`tel:911234567890`} className="bg-slate-100 text-slate-800 py-5 rounded-3xl font-black text-xs flex items-center justify-center gap-2 uppercase tracking-widest shadow-sm">
                   CALL
                 </a>
                 <button 
                  onClick={() => handleComplete(task)}
                  className="bg-emerald-600 text-white py-5 rounded-3xl font-black text-xs shadow-xl active:scale-95 uppercase tracking-widest"
                 >
                   COMPLETE
                 </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* New Available Tasks */}
      <section>
        <h2 className="text-lg font-black text-slate-800 mb-4 uppercase tracking-tighter">Jobs in Lucknow</h2>
        <div className="space-y-4">
          {availableTasks.length === 0 ? (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[40px] py-16 text-center text-slate-300 font-black uppercase tracking-[0.2em] px-4 text-xs">
              WAITING FOR WORK...
            </div>
          ) : (
            availableTasks.map(task => (
              <div key={task.id} className="bg-white rounded-[40px] p-6 shadow-xl border border-indigo-50 relative overflow-hidden group">
                <div className="flex items-start gap-5 mb-6">
                  <div className="bg-slate-50 text-indigo-500 p-5 rounded-[30px] group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                    {CategoryIcons[task.category]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                       <span className="bg-indigo-50 text-indigo-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">📍 {task.location}</span>
                       <span className="bg-amber-100 text-amber-700 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest italic">₹{task.price}</span>
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 leading-[0.9] uppercase tracking-tighter">
                      {task.simpleSummary || task.title}
                    </h3>
                  </div>
                </div>

                <button 
                  onClick={() => handleAccept(task)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-6 rounded-[30px] font-black text-xl shadow-2xl active:scale-95 transition-all provider-button flex items-center justify-center gap-4 uppercase tracking-tighter"
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={5} d="M5 13l4 4L19 7" />
                  </svg>
                  ACCEPT JOB
                </button>
                
                <div className="mt-5 flex justify-between items-center text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">
                  <span>Lucknow • {task.category}</span>
                  <span>{new Date(task.datePosted).getHours()}:{new Date(task.datePosted).getMinutes()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default ProviderDashboard;
