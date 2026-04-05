import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Tv } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/dashboard');
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white overflow-hidden relative">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]" />
      
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center"
      >
        <motion.div
          animate={{ 
            boxShadow: ["0px 0px 0px 0px rgba(59, 130, 246, 0)", "0px 0px 40px 10px rgba(59, 130, 246, 0.3)", "0px 0px 0px 0px rgba(59, 130, 246, 0)"]
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl mb-6"
        >
          <Tv className="w-16 h-16 text-blue-400" />
        </motion.div>
        
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent"
        >
          Nexus Cast
        </motion.h1>
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="text-white/50 mt-2 text-sm uppercase tracking-widest"
        >
          Smart TV Control
        </motion.p>
      </motion.div>
    </div>
  );
}
