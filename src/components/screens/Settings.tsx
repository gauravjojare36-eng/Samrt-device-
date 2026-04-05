import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Monitor, Smartphone, Shield, Zap, Moon, LogOut, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/src/components/ui/Button';
import { useAuth } from '@/src/store/AuthContext';

export default function Settings() {
  const navigate = useNavigate();
  const { user, signIn, logOut } = useAuth();

  return (
    <div className="min-h-screen bg-black text-white p-6 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-900/10 blur-[100px] pointer-events-none" />
      
      <header className="flex items-center gap-4 mb-10 relative z-10 pt-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full bg-white/5">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-2xl font-bold">Settings</h1>
      </header>

      <div className="space-y-8 relative z-10">
        
        {/* Account Section */}
        <section>
          <h2 className="text-sm font-medium text-white/50 uppercase tracking-wider mb-4">Account</h2>
          <div className="bg-white/5 border border-white/10 rounded-3xl p-4 space-y-2 backdrop-blur-md">
            {user ? (
              <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer">
                <div className="flex items-center gap-4">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="Profile" className="w-10 h-10 rounded-full" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold">
                      {user.email?.[0].toUpperCase() || 'U'}
                    </div>
                  )}
                  <div>
                    <p className="font-medium">{user.displayName || user.email}</p>
                    <p className="text-xs text-purple-400">Pro Plan Active</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <p className="text-white/60 mb-4 text-sm">Sign in to sync your devices and routines across platforms.</p>
                <Button onClick={signIn} className="bg-white text-black hover:bg-white/90 rounded-xl">
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign In (Local Mode)
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* Preferences */}
        <section>
          <h2 className="text-sm font-medium text-white/50 uppercase tracking-wider mb-4">Preferences</h2>
          <div className="bg-white/5 border border-white/10 rounded-3xl p-2 backdrop-blur-md">
            <div className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer">
              <div className="flex items-center gap-4">
                <Monitor className="w-5 h-5 text-white/70" />
                <span className="font-medium">Device Management</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer">
              <div className="flex items-center gap-4">
                <Zap className="w-5 h-5 text-white/70" />
                <span className="font-medium">Automation Routines</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer">
              <div className="flex items-center gap-4">
                <Shield className="w-5 h-5 text-white/70" />
                <span className="font-medium">Security & Pairing</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer">
              <div className="flex items-center gap-4">
                <Moon className="w-5 h-5 text-white/70" />
                <span className="font-medium">Appearance</span>
              </div>
            </div>
          </div>
        </section>

        {user && (
          <Button onClick={logOut} variant="destructive" className="w-full rounded-2xl py-6 bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20">
            <LogOut className="w-5 h-5 mr-2" />
            Sign Out
          </Button>
        )}

      </div>
    </div>
  );
}
