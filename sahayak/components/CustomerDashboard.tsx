
import React, { useState, useEffect } from 'react';
import { User, Task, ServiceCategory, TaskStatus, UserType } from '../types';
import { COMMISSION_RATE, CategoryIcons } from '../constants';
import { storage } from '../services/storage';
import { simplifyTaskDescription } from '../services/geminiService';
import QRCodeGenerator from './QRCodeGenerator';

interface CustomerDashboardProps {
  user: User;
  tasks: Task[];
  onTaskUpdate: () => void;
}

const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ user, tasks, onTaskUpdate }) => {
  const [activeTab, setActiveTab] = useState<'MY_JOBS' | 'FIND_WORKERS'>('MY_JOBS');
  const [showPostModal, setShowPostModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState<Task | null>(null);
  const [showHireModal, setShowHireModal] = useState<User | null>(null);
  
  const [allProviders, setAllProviders] = useState<User[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: ServiceCategory.MISC
  });

  const [hireHours, setHireHours] = useState('1');
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    if (activeTab === 'FIND_WORKERS') {
      const users = storage.getUsers();
      setAllProviders(users.filter(u => u.type === UserType.PROVIDER));
    }
  }, [activeTab]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.price) return;

    setIsPosting(true);
    const priceNum = parseFloat(formData.price);
    const commission = priceNum * COMMISSION_RATE;
    
    const simpleSummary = await simplifyTaskDescription(formData.description || formData.title);

    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      customerId: user.id,
      title: formData.title,
      description: formData.description,
      category: formData.category,
      price: priceNum,
      commission: commission,
      status: TaskStatus.POSTED,
      datePosted: Date.now(),
      location: user.location || "Lucknow City",
      simpleSummary: simpleSummary
    };

    storage.saveTask(newTask);
    onTaskUpdate();
    setFormData({ title: '', description: '', price: '', category: ServiceCategory.MISC });
    setShowPostModal(false);
    setIsPosting(false);
    setShowPaymentModal(newTask);
  };

  const handleDirectHire = async () => {
    if (!showHireModal || !hireHours) return;

    setIsPosting(true);
    const hours = parseFloat(hireHours);
    const rate = showHireModal.hourlyRate || 0;
    const totalPrice = hours * rate;
    const commission = totalPrice * COMMISSION_RATE;

    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      customerId: user.id,
      providerId: showHireModal.id,
      title: `Direct Hire: ${showHireModal.name}`,
      description: `Hire for ${hours} hours of ${showHireModal.primaryCategory} work.`,
      category: showHireModal.primaryCategory || ServiceCategory.MISC,
      price: totalPrice,
      commission: commission,
      status: TaskStatus.POSTED, 
      datePosted: Date.now(),
      location: user.location || "Lucknow City",
      simpleSummary: `Direct Work for ${showHireModal.name} - ${hours} hrs`
    };

    storage.saveTask(newTask);
    onTaskUpdate();
    setShowHireModal(null);
    setIsPosting(false);
    setShowPaymentModal(newTask);
  };

  const handlePaymentConfirm = () => {
    if (showPaymentModal) {
      const isDirectHire = !!showPaymentModal.providerId;
      const newStatus = isDirectHire ? TaskStatus.ACCEPTED : TaskStatus.COMMISSION_PAID;
      
      const updatedTask = { ...showPaymentModal, status: newStatus };
      storage.saveTask(updatedTask);
      
      if (isDirectHire) {
        // Notify the specific worker
        storage.addNotification(
          showPaymentModal.providerId!, 
          `💰 PAYMENT CONFIRMED! ${user.name} hired you for a job in ${updatedTask.location}.`
        );
      } else {
        // Mock notification for "Work Near You" (to simulate all providers seeing it)
        const providers = storage.getUsers().filter(u => u.type === UserType.PROVIDER);
        providers.forEach(p => {
          storage.addNotification(p.id, `🆕 NEW JOB: ₹${updatedTask.price} work available in ${updatedTask.location}!`);
        });
      }
      
      onTaskUpdate();
      setShowPaymentModal(null);
    }
  };

  return (
    <div className="p-4">
      <div className="flex bg-slate-200 p-1 rounded-2xl mb-6 shadow-inner">
        <button 
          onClick={() => setActiveTab('MY_JOBS')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${activeTab === 'MY_JOBS' ? 'bg-white shadow-md text-indigo-700' : 'text-slate-500'}`}
        >
          My Bookings
        </button>
        <button 
          onClick={() => setActiveTab('FIND_WORKERS')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${activeTab === 'FIND_WORKERS' ? 'bg-white shadow-md text-indigo-700' : 'text-slate-500'}`}
        >
          Find Workers
        </button>
      </div>

      {activeTab === 'MY_JOBS' ? (
        <>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Active Jobs</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/></svg>
                {user.location}
              </p>
            </div>
            <button 
              onClick={() => setShowPostModal(true)}
              className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-black text-xs shadow-lg active:scale-95"
            >
              + POST JOB
            </button>
          </div>

          <div className="space-y-4">
            {tasks.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl py-12 text-center px-6">
                <p className="text-slate-400 font-bold text-sm uppercase tracking-wider">No active bookings yet.</p>
              </div>
            ) : (
              tasks.map(task => (
                <div key={task.id} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-black text-slate-900 uppercase tracking-tighter text-lg">{task.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                         <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full uppercase">{task.location}</span>
                         <span className="text-[10px] text-slate-400 font-bold">{new Date(task.datePosted).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                      task.status === TaskStatus.POSTED ? 'bg-amber-100 text-amber-700' :
                      task.status === TaskStatus.COMMISSION_PAID ? 'bg-blue-100 text-blue-700' :
                      task.status === TaskStatus.ACCEPTED ? 'bg-green-100 text-green-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {task.status.replace('_', ' ')}
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-end mt-6">
                    <div className="text-indigo-600 font-black text-2xl">₹{task.price}</div>
                    {task.status === TaskStatus.POSTED && (
                      <button 
                        onClick={() => setShowPaymentModal(task)}
                        className="bg-amber-500 text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-md active:scale-95"
                      >
                        PAY ₹{task.commission.toFixed(0)} COMM.
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-800 tracking-tight mb-4">Nearby Workers</h2>
          {allProviders.length === 0 ? (
            <div className="text-center py-12 text-slate-400 font-bold uppercase tracking-widest">No workers found yet.</div>
          ) : (
            allProviders.map(provider => (
              <div key={provider.id} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-indigo-50 text-indigo-600 p-4 rounded-2xl">
                    {CategoryIcons[provider.primaryCategory || ServiceCategory.MISC]}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-xl uppercase tracking-tighter leading-none">{provider.name}</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{provider.primaryCategory}</p>
                    <div className="flex items-center gap-1 mt-2">
                      <span className="text-indigo-600 font-black text-lg italic">₹{provider.hourlyRate}</span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">/ Hour</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setShowHireModal(provider)}
                  className="bg-indigo-600 text-white px-6 py-3.5 rounded-2xl font-black text-xs shadow-lg active:scale-95 uppercase tracking-widest"
                >
                  Hire
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Post Modal */}
      {showPostModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-slide-up">
            <div className="flex justify-between mb-6">
              <h2 className="text-2xl font-black uppercase tracking-tighter">Post a Job</h2>
              <button onClick={() => setShowPostModal(false)} className="text-slate-400 font-black">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {Object.values(ServiceCategory).map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFormData({...formData, category: cat})}
                    className={`p-3 rounded-xl text-[10px] font-black uppercase border-2 transition-all ${formData.category === cat ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 text-slate-500'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <input type="text" placeholder="What do you need?" className="w-full p-4 bg-slate-100 rounded-xl font-bold placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              <textarea placeholder="Job Details..." className="w-full p-4 bg-slate-100 rounded-xl h-24 font-bold placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              
              <div className="flex items-center gap-3 bg-slate-100 p-4 rounded-xl border-2 border-slate-200">
                <span className="font-black text-slate-400 italic">₹</span>
                <input type="number" placeholder="Offer Price" className="bg-transparent font-black text-lg outline-none flex-1" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
              </div>

              <div className="bg-indigo-50 p-4 rounded-2xl">
                <p className="text-[10px] font-black text-indigo-700 uppercase tracking-widest mb-1 text-center">Commission: ₹{(parseFloat(formData.price || '0') * COMMISSION_RATE).toFixed(0)}</p>
              </div>

              <button type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-lg shadow-lg active:scale-95 transition-all" disabled={isPosting}>
                {isPosting ? 'SIMPLIFYING...' : 'LIST JOB'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Hire Provider Modal */}
      {showHireModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-3xl p-8 shadow-2xl">
            <h2 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tighter">Hire {showHireModal.name}</h2>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-6">Location: {user.location}</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Estimated Hours</label>
                <div className="flex items-center gap-3 bg-slate-100 p-4 rounded-xl">
                  <input 
                    type="number" 
                    className="bg-transparent font-black text-xl outline-none flex-1"
                    value={hireHours}
                    onChange={(e) => setHireHours(e.target.value)}
                    min="1"
                  />
                  <span className="text-xs font-black text-slate-400 uppercase">Hours</span>
                </div>
              </div>

              <div className="bg-indigo-50 p-5 rounded-3xl space-y-3">
                <div className="flex justify-between text-xs font-bold uppercase tracking-tighter">
                  <span className="text-slate-500">Rate</span>
                  <span className="text-indigo-900 italic">₹{showHireModal.hourlyRate}/hr</span>
                </div>
                <div className="flex justify-between text-lg font-black tracking-tighter">
                  <span className="text-indigo-900">Total</span>
                  <span className="text-indigo-600 italic">₹{(parseFloat(hireHours || '0') * (showHireModal.hourlyRate || 0)).toFixed(0)}</span>
                </div>
                <div className="border-t border-indigo-100 pt-3 flex justify-between text-[10px] font-black uppercase tracking-widest">
                  <span className="text-indigo-400">Commission</span>
                  <span className="text-indigo-700">₹{(parseFloat(hireHours || '0') * (showHireModal.hourlyRate || 0) * COMMISSION_RATE).toFixed(0)}</span>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setShowHireModal(null)}
                  className="flex-1 py-4 text-slate-400 font-black text-[10px] uppercase tracking-widest"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDirectHire}
                  className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black text-xs shadow-lg active:scale-95 uppercase tracking-widest"
                >
                  Proceed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-slate-900/95 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-[40px] p-10 text-center shadow-2xl animate-scale-up">
            <h2 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tighter">Commission Payment</h2>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-8">Scan QR to activate your job</p>
            
            <QRCodeGenerator amount={showPaymentModal.commission} />

            <div className="mt-10 space-y-4">
              <button 
                onClick={handlePaymentConfirm} 
                className="w-full bg-emerald-600 text-white py-5 rounded-2xl font-black text-lg shadow-xl active:scale-95 transition-all uppercase tracking-tighter flex items-center justify-center gap-3"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/></svg>
                I HAVE PAID
              </button>
              <button onClick={() => setShowPaymentModal(null)} className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Pay later</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
