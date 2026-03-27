import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, where, orderBy, limit, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { DailyReading, OperationType } from '../types';
import { getSafetyPrecautions } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Thermometer, 
  Droplets, 
  Ruler, 
  ShieldCheck, 
  History, 
  RefreshCw, 
  AlertCircle,
  ChevronRight,
  Info
} from 'lucide-react';
import { cn } from '../lib/utils';

export function Dashboard() {
  const [readings, setReadings] = useState<DailyReading[]>([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'readings'),
      where('uid', '==', auth.currentUser.uid),
      orderBy('timestamp', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as DailyReading[];
      setReadings(data);
      setLoading(false);
    }, (err) => {
      console.error("Firestore Error:", err);
      setError("Failed to load readings. Please check your connection.");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleCheckNow = async () => {
    if (!auth.currentUser) return;
    setChecking(true);
    setError('');

    try {
      // Simulate sensor readings
      const temperature = Math.floor(Math.random() * 15) + 20; // 20-35 C
      const humidity = Math.floor(Math.random() * 40) + 40; // 40-80 %
      const distance = Math.floor(Math.random() * 200) + 10; // 10-210 cm

      const precautions = await getSafetyPrecautions(temperature, humidity, distance);
      
      const newReading: DailyReading = {
        uid: auth.currentUser.uid,
        timestamp: new Date().toISOString(),
        temperature,
        humidity,
        distance,
        precautions: JSON.stringify(precautions)
      };

      await addDoc(collection(db, 'readings'), newReading);
    } catch (err: any) {
      console.error("Error adding reading:", err);
      setError("Failed to save reading. Please try again.");
    } finally {
      setChecking(false);
    }
  };

  const latestReading = readings[0];
  const precautions = latestReading?.precautions ? JSON.parse(latestReading.precautions) : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-blue-600/30 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Daily Monitor</h1>
          <p className="text-slate-500 text-sm">Check your environment safety</p>
        </div>
        <button
          onClick={handleCheckNow}
          disabled={checking}
          className={cn(
            "p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all",
            checking && "opacity-70 animate-pulse"
          )}
        >
          <RefreshCw className={cn("w-6 h-6", checking && "animate-spin")} />
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Main Stats */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard 
          icon={<Thermometer className="text-orange-500" />}
          label="Temperature"
          value={latestReading ? `${latestReading.temperature}°C` : '--'}
          subValue={latestReading ? (latestReading.temperature > 30 ? 'High' : 'Normal') : ''}
          color="orange"
        />
        <StatCard 
          icon={<Droplets className="text-blue-500" />}
          label="Humidity"
          value={latestReading ? `${latestReading.humidity}%` : '--'}
          subValue={latestReading ? (latestReading.humidity > 70 ? 'Humid' : 'Normal') : ''}
          color="blue"
        />
        <StatCard 
          icon={<Ruler className="text-emerald-500" />}
          label="Distance"
          value={latestReading ? `${latestReading.distance}cm` : '--'}
          subValue={latestReading ? (latestReading.distance < 50 ? 'Close' : 'Safe') : ''}
          color="emerald"
          className="col-span-2"
        />
      </div>

      {/* Precautions */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="text-blue-600 w-6 h-6" />
          <h2 className="text-lg font-bold text-slate-900">Safety Precautions</h2>
        </div>
        
        {precautions.length > 0 ? (
          <div className="space-y-3">
            {precautions.map((p: string, idx: number) => (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                key={idx} 
                className="flex items-start gap-3 p-3 bg-slate-50 rounded-2xl"
              >
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                <p className="text-slate-700 text-sm leading-relaxed">{p}</p>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400">
            <Info className="w-12 h-12 mx-auto mb-2 opacity-20" />
            <p className="text-sm">No readings yet. Click the refresh button to check.</p>
          </div>
        )}
      </div>

      {/* History */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <History className="text-slate-400 w-5 h-5" />
          <h2 className="text-lg font-bold text-slate-900">Recent History</h2>
        </div>
        
        <div className="space-y-3">
          {readings.slice(1).map((r, idx) => (
            <div key={r.id || idx} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">{new Date(r.timestamp).toLocaleString()}</p>
                <div className="flex gap-3 mt-1">
                  <span className="text-sm font-medium text-slate-700">{r.temperature}°C</span>
                  <span className="text-sm font-medium text-slate-700">{r.humidity}%</span>
                  <span className="text-sm font-medium text-slate-700">{r.distance}cm</span>
                </div>
              </div>
              <ChevronRight className="text-slate-300 w-5 h-5" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subValue, color, className }: any) {
  const colors: any = {
    orange: 'bg-orange-50 border-orange-100',
    blue: 'bg-blue-50 border-blue-100',
    emerald: 'bg-emerald-50 border-emerald-100',
  };

  return (
    <div className={cn("bg-white p-5 rounded-3xl shadow-sm border border-slate-100", className)}>
      <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center mb-4", colors[color])}>
        {icon}
      </div>
      <p className="text-slate-500 text-xs font-medium uppercase tracking-wider">{label}</p>
      <div className="flex items-baseline gap-2 mt-1">
        <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
        <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase", 
          subValue === 'High' || subValue === 'Humid' || subValue === 'Close' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'
        )}>
          {subValue}
        </span>
      </div>
    </div>
  );
}
