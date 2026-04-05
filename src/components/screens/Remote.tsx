import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, ChevronRight, ChevronUp, ChevronDown, 
  Circle, Home, ArrowLeft, Volume2, VolumeX, Volume1,
  Mic, Keyboard, Power, Menu, X, Send, Activity
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSocket } from '@/src/store/SocketContext';
import { Button } from '@/src/components/ui/Button';

export default function Remote() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [mode, setMode] = useState<'dpad' | 'touchpad'>('dpad');
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [showVoice, setShowVoice] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (socket && id) {
      socket.emit('connect_device', id);
    }
  }, [socket, id]);

  useEffect(() => {
    if (showKeyboard && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showKeyboard]);

  const sendCommand = (command: string, value?: string) => {
    if (socket) {
      if (navigator.vibrate) navigator.vibrate(50);
      socket.emit('send_command', { deviceId: id, command, value });
    }
  };

  const handleSendText = () => {
    if (inputText) {
      sendCommand('INPUT_TEXT', inputText);
      setInputText('');
      setShowKeyboard(false);
    }
  };

  const toggleVoice = () => {
    if (!showVoice) {
      setShowVoice(true);
      startListening();
    } else {
      setShowVoice(false);
      setIsListening(false);
    }
  };

  const startListening = () => {
    // Mock Web Speech API for preview
    setIsListening(true);
    setTranscript('Listening...');
    
    setTimeout(() => {
      setTranscript('Open YouTube');
      setTimeout(() => {
        sendCommand('VOICE_COMMAND', 'Open YouTube');
        setIsListening(false);
        setTimeout(() => setShowVoice(false), 1000);
      }, 1000);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-64 bg-blue-600/10 blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="flex justify-between items-center p-6 relative z-10">
        <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')} className="rounded-full bg-white/5">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="text-center">
          <h2 className="font-medium">Living Room TV</h2>
          <div className="flex items-center justify-center gap-1.5 mt-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span className="text-[10px] text-white/50 uppercase tracking-wider">Connected</span>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="rounded-full bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-400">
          <Power className="w-5 h-5" />
        </Button>
      </header>

      {/* Main Control Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
        
        {/* Mode Switcher */}
        <div className="flex bg-white/5 p-1 rounded-full mb-12 border border-white/10 backdrop-blur-md">
          <button 
            onClick={() => setMode('dpad')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${mode === 'dpad' ? 'bg-white/10 shadow-lg' : 'text-white/50 hover:text-white'}`}
          >
            D-Pad
          </button>
          <button 
            onClick={() => setMode('touchpad')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${mode === 'touchpad' ? 'bg-white/10 shadow-lg' : 'text-white/50 hover:text-white'}`}
          >
            Touchpad
          </button>
        </div>

        {mode === 'dpad' ? (
          <div className="relative w-72 h-72 flex items-center justify-center">
            {/* D-Pad Background */}
            <div className="absolute inset-0 bg-white/5 rounded-full border border-white/10 shadow-[inset_0_0_50px_rgba(0,0,0,0.5)]" />
            
            {/* Center Button */}
            <button 
              onClick={() => sendCommand('ENTER')}
              className="absolute z-20 w-24 h-24 bg-white/10 rounded-full border border-white/20 flex items-center justify-center active:scale-95 transition-transform hover:bg-white/15"
            >
              <Circle className="w-6 h-6 text-white/50" />
            </button>

            {/* Directional Buttons */}
            <button onClick={() => sendCommand('UP')} className="absolute top-4 z-10 p-4 active:scale-90 transition-transform text-white/70 hover:text-white">
              <ChevronUp className="w-8 h-8" />
            </button>
            <button onClick={() => sendCommand('DOWN')} className="absolute bottom-4 z-10 p-4 active:scale-90 transition-transform text-white/70 hover:text-white">
              <ChevronDown className="w-8 h-8" />
            </button>
            <button onClick={() => sendCommand('LEFT')} className="absolute left-4 z-10 p-4 active:scale-90 transition-transform text-white/70 hover:text-white">
              <ChevronLeft className="w-8 h-8" />
            </button>
            <button onClick={() => sendCommand('RIGHT')} className="absolute right-4 z-10 p-4 active:scale-90 transition-transform text-white/70 hover:text-white">
              <ChevronRight className="w-8 h-8" />
            </button>
          </div>
        ) : (
          <div 
            className="w-full max-w-sm aspect-square bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md flex items-center justify-center relative overflow-hidden"
            onTouchMove={(e) => {
              e.preventDefault();
            }}
          >
            <div className="text-white/30 text-sm flex flex-col items-center">
              <div className="w-12 h-1 bg-white/20 rounded-full mb-4" />
              Swipe to navigate
              <br/>
              Tap to select
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-6 mt-16">
          <Button variant="glass" size="icon" onClick={() => sendCommand('BACK')} className="w-14 h-14 rounded-full">
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <Button variant="glass" size="icon" onClick={() => sendCommand('HOME')} className="w-14 h-14 rounded-full bg-blue-600/20 border-blue-500/30 text-blue-400">
            <Home className="w-6 h-6" />
          </Button>
          <Button variant="glass" size="icon" onClick={() => sendCommand('MENU')} className="w-14 h-14 rounded-full">
            <Menu className="w-6 h-6" />
          </Button>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="p-6 pb-8 flex justify-between items-center relative z-10 bg-gradient-to-t from-black via-black to-transparent">
        <div className="flex bg-white/5 rounded-2xl border border-white/10 p-1">
          <Button variant="ghost" size="icon" onClick={() => sendCommand('VOL_DOWN')} className="rounded-xl">
            <Volume1 className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => sendCommand('MUTE')} className="rounded-xl text-white/50">
            <VolumeX className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => sendCommand('VOL_UP')} className="rounded-xl">
            <Volume2 className="w-5 h-5" />
          </Button>
        </div>

        <div className="flex gap-2">
          <Button 
            variant="glass" 
            size="icon" 
            className="rounded-2xl bg-purple-500/20 border-purple-500/30 text-purple-400"
            onClick={toggleVoice}
          >
            <Mic className="w-5 h-5" />
          </Button>
          <Button 
            variant="glass" 
            size="icon" 
            className="rounded-2xl"
            onClick={() => setShowKeyboard(true)}
          >
            <Keyboard className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Voice Modal */}
      <AnimatePresence>
        {showVoice && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6"
          >
            <Button variant="ghost" size="icon" onClick={toggleVoice} className="absolute top-6 right-6 rounded-full bg-white/10">
              <X className="w-5 h-5" />
            </Button>
            
            <div className="relative w-32 h-32 flex items-center justify-center mb-8">
              {isListening && (
                <>
                  <motion.div 
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-0 bg-purple-500 rounded-full blur-xl"
                  />
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1], opacity: [0.8, 0.2, 0.8] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                    className="absolute inset-4 bg-purple-400 rounded-full blur-lg"
                  />
                </>
              )}
              <div className="relative z-10 w-20 h-20 bg-purple-600 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(168,85,247,0.5)]">
                <Mic className="w-8 h-8 text-white" />
              </div>
            </div>
            
            <h3 className="text-2xl font-medium text-center mb-2">{transcript}</h3>
            {isListening && (
              <div className="flex items-center gap-2 text-purple-400 mt-4">
                <Activity className="w-4 h-4 animate-pulse" />
                <span className="text-sm uppercase tracking-widest">Processing</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyboard Modal */}
      <AnimatePresence>
        {showKeyboard && (
          <motion.div 
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute inset-x-0 bottom-0 z-50 bg-gray-900 border-t border-white/10 p-4 rounded-t-3xl shadow-2xl"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-sm text-white/70">Send Text to TV</h3>
              <Button variant="ghost" size="icon" onClick={() => setShowKeyboard(false)} className="w-8 h-8 rounded-full">
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex gap-2">
              <input 
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendText()}
                placeholder="Type here..."
                className="flex-1 bg-black border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
              <Button onClick={handleSendText} className="rounded-xl px-6 bg-blue-600 hover:bg-blue-700">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
