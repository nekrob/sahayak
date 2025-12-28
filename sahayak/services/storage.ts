
import { Task, User, Notification, TaskStatus } from '../types';

const USERS_KEY = 'sahayak_users';
const TASKS_KEY = 'sahayak_tasks';
const NOTIFS_KEY = 'sahayak_notifs';

export const storage = {
  getUsers: (): User[] => JSON.parse(localStorage.getItem(USERS_KEY) || '[]'),
  saveUser: (user: User) => {
    const users = storage.getUsers();
    localStorage.setItem(USERS_KEY, JSON.stringify([...users.filter(u => u.id !== user.id), user]));
  },
  
  getTasks: (): Task[] => JSON.parse(localStorage.getItem(TASKS_KEY) || '[]'),
  saveTask: (task: Task) => {
    const tasks = storage.getTasks();
    localStorage.setItem(TASKS_KEY, JSON.stringify([...tasks.filter(t => t.id !== task.id), task]));
  },

  getNotifications: (userId: string): Notification[] => {
    const all = JSON.parse(localStorage.getItem(NOTIFS_KEY) || '[]');
    return all.filter((n: Notification) => n.userId === userId);
  },
  addNotification: (userId: string, message: string) => {
    const all = JSON.parse(localStorage.getItem(NOTIFS_KEY) || '[]');
    const newNotif: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      message,
      timestamp: Date.now(),
      isRead: false
    };
    localStorage.setItem(NOTIFS_KEY, JSON.stringify([...all, newNotif]));
  }
};
