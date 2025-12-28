
import React, { useState } from 'react';
import { User, UserType, ServiceCategory } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [step, setStep] = useState<'INITIAL' | 'PROVIDER_DETAILS'>('INITIAL');
  
  // Provider specific details
  const [hourlyRate, setHourlyRate] = useState('');
  const [category, setCategory] = useState<ServiceCategory>(ServiceCategory.MISC);

  const handleInitialSubmit = (type: UserType) => {
    if (!name || !phone) {
      alert("Please enter Name and Phone");
      return;
    }
    if (type === UserType.CUSTOMER && !location) {
      alert("Please enter your Area/Neighborhood");
      return;
    }

    if (type === UserType.PROVIDER) {
      setStep('PROVIDER_DETAILS');
    } else {
      completeLogin(UserType.CUSTOMER);
    }
  };

  const completeLogin = (type: UserType) => {
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      phone,
      type,
      city: "Lucknow",
      location: type === UserType.CUSTOMER ? location : undefined,
      earnings: 0,
      hourlyRate: type === UserType.PROVIDER ? parseFloat(hourlyRate) : undefined,
      primaryCategory: type === UserType.PROVIDER ? category : undefined
    };
    onLogin(newUser);
  };

  return (
    <div className="min-h-screen bg-indigo-700 flex flex-col justify-center px-6 py-12 text-white">
      <div className="mb-10 text-center">
        <h1 className="text-5xl font-extrabold tracking-tight mb-2">Sahayak</h1>
        <p className="text-indigo-200">Local Service, Made Simple.</p>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-2xl text-slate-800">
        {step === 'INITIAL' ? (
          <>
            <h2 className="text-xl font-bold mb-6 text-center">Get Started</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-500 mb-1 uppercase tracking-tight">Your Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full bg-slate-100 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-500 mb-1 uppercase tracking-tight">Phone Number</label>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit number"
                  className="w-full bg-slate-100 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-500 mb-1 uppercase tracking-tight">Your Area (e.g. Aliganj)</label>
                <input 
                  type="text" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Neighborhood name"
                  className="w-full bg-slate-100 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4">
              <button 
                onClick={() => handleInitialSubmit(UserType.CUSTOMER)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-bold text-lg shadow-lg active:scale-95 transition-all"
              >
                I Need a Service
              </button>
              
              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-4 text-slate-400 text-sm font-bold">OR</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              <button 
                onClick={() => handleInitialSubmit(UserType.PROVIDER)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-xl font-bold text-lg shadow-lg active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                I am a Worker
              </button>
            </div>
          </>
        ) : (
          <>
            <button onClick={() => setStep('INITIAL')} className="text-indigo-600 font-bold text-sm mb-4 flex items-center gap-1">
              ← BACK
            </button>
            <h2 className="text-xl font-bold mb-6">Worker Profile</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wider">Your Best Skill</label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(ServiceCategory).map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`p-3 rounded-xl text-xs font-bold border-2 transition-all ${
                        category === cat ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 text-slate-500'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wider">Hourly Rate (₹/Hour)</label>
                <div className="flex items-center gap-3 bg-slate-100 p-4 rounded-xl">
                  <span className="font-bold text-slate-400">₹</span>
                  <input 
                    type="number" 
                    placeholder="e.g. 200"
                    className="bg-transparent font-bold outline-none flex-1"
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                  />
                  <span className="text-xs font-bold text-slate-400">/ HR</span>
                </div>
              </div>

              <button 
                onClick={() => completeLogin(UserType.PROVIDER)}
                className="w-full bg-emerald-600 text-white py-4 rounded-xl font-black text-xl shadow-lg active:scale-95"
              >
                FINISH & FIND WORK
              </button>
            </div>
          </>
        )}
      </div>
      
      <p className="mt-8 text-center text-indigo-300 text-xs">
        Currently serving Lucknow only. <br/> By continuing, you agree to our Terms.
      </p>
    </div>
  );
};

export default Login;
