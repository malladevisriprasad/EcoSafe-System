import React, { useState } from 'react';
import { auth, db } from '../firebase';
import { signOut, deleteUser } from 'firebase/auth';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Shield, 
  ChevronRight, 
  Settings, 
  Bell, 
  HelpCircle, 
  X, 
  Check, 
  AlertTriangle,
  Moon,
  Sun,
  Thermometer,
  Smartphone,
  MessageCircle,
  BookOpen,
  LogOut
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

type SettingType = 'security' | 'notifications' | 'app' | 'help' | null;

export function Profile() {
  const user = auth.currentUser;
  const navigate = useNavigate();
  const [activeSetting, setActiveSetting] = useState<SettingType>(null);
  
  // Simulated settings state (would normally come from Firestore)
  const [notifs, setNotifs] = useState({
    temp: true,
    humidity: false,
    distance: true
  });
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [unit, setUnit] = useState<'C' | 'F'>('C');

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="text-center py-8">
        <div className="w-24 h-24 bg-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-blue-200 border-4 border-white">
          <User className="text-white w-12 h-12" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">{user?.displayName || 'User'}</h2>
        <p className="text-slate-500 text-sm">{user?.email}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 text-center">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Status</p>
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full" />
            <span className="text-sm font-bold text-slate-700">Protected</span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 text-center">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Member Since</p>
          <span className="text-sm font-bold text-slate-700">
            {new Date(user?.metadata.creationTime || '').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Settings List */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <SettingItem 
          icon={<Shield className="text-blue-600" />} 
          label="Security Settings" 
          onClick={() => setActiveSetting('security')}
        />
        <SettingItem 
          icon={<Bell className="text-orange-500" />} 
          label="Notification Preferences" 
          onClick={() => setActiveSetting('notifications')}
        />
        <SettingItem 
          icon={<Settings className="text-slate-500" />} 
          label="App Settings" 
          onClick={() => setActiveSetting('app')}
        />
        <SettingItem 
          icon={<HelpCircle className="text-emerald-500" />} 
          label="Help & Support" 
          border={false} 
          onClick={() => setActiveSetting('help')}
        />
      </div>

      {/* Logout Button */}
      <button 
        onClick={handleLogout}
        className="w-full p-4 bg-white rounded-3xl shadow-sm border border-slate-100 flex items-center justify-center gap-2 text-red-600 font-bold hover:bg-red-50 transition-colors"
      >
        <LogOut className="w-5 h-5" />
        Sign Out
      </button>

      {/* Safety Tip */}
      <div className="bg-blue-600 rounded-3xl p-6 text-white shadow-lg shadow-blue-200 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
        <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
          <Shield className="w-5 h-5" />
          Safety Tip
        </h3>
        <p className="text-blue-100 text-sm leading-relaxed">
          Always keep your EcoSafe monitor active to receive real-time alerts and precautions for your environment.
        </p>
      </div>

      {/* Settings Panel Overlay */}
      <AnimatePresence>
        {activeSetting && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveSetting(null)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white rounded-t-[40px] z-[70] p-8 shadow-2xl border-t border-slate-100"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-slate-900 capitalize">
                  {activeSetting.replace('-', ' ')}
                </h3>
                <button 
                  onClick={() => setActiveSetting(null)}
                  className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-slate-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                {activeSetting === 'security' && (
                  <div className="space-y-4">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-xs text-slate-400 font-bold uppercase mb-2">Account Email</p>
                      <p className="text-sm font-medium text-slate-700">{user?.email}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-xs text-slate-400 font-bold uppercase mb-2">Provider</p>
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-slate-700">Google Authentication</span>
                      </div>
                    </div>
                    <button className="w-full p-4 border-2 border-red-50 text-red-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-50 transition-colors">
                      <AlertTriangle className="w-5 h-5" />
                      Delete Account Data
                    </button>
                  </div>
                )}

                {activeSetting === 'notifications' && (
                  <div className="space-y-4">
                    <ToggleItem 
                      label="Temperature Alerts" 
                      description="Notify when temp exceeds 30°C"
                      active={notifs.temp}
                      onClick={() => setNotifs(prev => ({ ...prev, temp: !prev.temp }))}
                    />
                    <ToggleItem 
                      label="Humidity Alerts" 
                      description="Notify when humidity is over 70%"
                      active={notifs.humidity}
                      onClick={() => setNotifs(prev => ({ ...prev, humidity: !prev.humidity }))}
                    />
                    <ToggleItem 
                      label="Distance Alerts" 
                      description="Notify when objects are too close"
                      active={notifs.distance}
                      onClick={() => setNotifs(prev => ({ ...prev, distance: !prev.distance }))}
                    />
                  </div>
                )}

                {activeSetting === 'app' && (
                  <div className="space-y-6">
                    <div>
                      <p className="text-xs text-slate-400 font-bold uppercase mb-3">Theme Mode</p>
                      <div className="grid grid-cols-2 gap-3">
                        <button 
                          onClick={() => setTheme('light')}
                          className={cn(
                            "p-4 rounded-2xl border-2 flex items-center justify-center gap-2 transition-all",
                            theme === 'light' ? "border-blue-600 bg-blue-50 text-blue-600" : "border-slate-100 text-slate-500"
                          )}
                        >
                          <Sun className="w-5 h-5" />
                          <span className="font-bold text-sm">Light</span>
                        </button>
                        <button 
                          onClick={() => setTheme('dark')}
                          className={cn(
                            "p-4 rounded-2xl border-2 flex items-center justify-center gap-2 transition-all",
                            theme === 'dark' ? "border-blue-600 bg-blue-50 text-blue-600" : "border-slate-100 text-slate-500"
                          )}
                        >
                          <Moon className="w-5 h-5" />
                          <span className="font-bold text-sm">Dark</span>
                        </button>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-bold uppercase mb-3">Temperature Unit</p>
                      <div className="grid grid-cols-2 gap-3">
                        <button 
                          onClick={() => setUnit('C')}
                          className={cn(
                            "p-4 rounded-2xl border-2 flex items-center justify-center gap-2 transition-all",
                            unit === 'C' ? "border-blue-600 bg-blue-50 text-blue-600" : "border-slate-100 text-slate-500"
                          )}
                        >
                          <span className="font-bold text-lg">°C</span>
                          <span className="font-bold text-sm">Celsius</span>
                        </button>
                        <button 
                          onClick={() => setUnit('F')}
                          className={cn(
                            "p-4 rounded-2xl border-2 flex items-center justify-center gap-2 transition-all",
                            unit === 'F' ? "border-blue-600 bg-blue-50 text-blue-600" : "border-slate-100 text-slate-500"
                          )}
                        >
                          <span className="font-bold text-lg">°F</span>
                          <span className="font-bold text-sm">Fahrenheit</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeSetting === 'help' && (
                  <div className="space-y-3">
                    <HelpItem icon={<BookOpen />} label="User Guide" />
                    <HelpItem icon={<MessageCircle />} label="Contact Support" />
                    <HelpItem icon={<Shield />} label="Privacy Policy" />
                    <div className="p-6 bg-blue-50 rounded-3xl text-center mt-4">
                      <p className="text-xs text-blue-600 font-bold uppercase mb-1">App Version</p>
                      <p className="text-sm font-bold text-blue-900">v1.2.0 (Stable)</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function SettingItem({ icon, label, onClick, border = true }: { icon: React.ReactNode, label: string, onClick: () => void, border?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors",
        border && "border-b border-slate-100"
      )}
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center">
          {icon}
        </div>
        <span className="text-sm font-bold text-slate-700">{label}</span>
      </div>
      <ChevronRight className="text-slate-300 w-5 h-5" />
    </button>
  );
}

function ToggleItem({ label, description, active, onClick }: { label: string, description: string, active: boolean, onClick: () => void }) {
  return (
    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
      <div>
        <p className="text-sm font-bold text-slate-700">{label}</p>
        <p className="text-[10px] text-slate-400 font-medium">{description}</p>
      </div>
      <button 
        onClick={onClick}
        className={cn(
          "w-12 h-6 rounded-full transition-all relative",
          active ? "bg-blue-600" : "bg-slate-300"
        )}
      >
        <div className={cn(
          "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
          active ? "left-7" : "left-1"
        )} />
      </button>
    </div>
  );
}

function HelpItem({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <button className="w-full p-4 flex items-center justify-between bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors">
      <div className="flex items-center gap-3">
        <div className="text-blue-600">
          {React.cloneElement(icon as React.ReactElement, { className: 'w-5 h-5' })}
        </div>
        <span className="text-sm font-bold text-slate-700">{label}</span>
      </div>
      <ChevronRight className="text-slate-300 w-4 h-4" />
    </button>
  );
}
