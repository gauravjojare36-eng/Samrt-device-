import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Tv, Search, Wifi, ChevronRight, Settings, Sparkles, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '@/src/store/SocketContext';
import { Button } from '@/src/components/ui/Button';
import { useAuth } from '@/src/store/AuthContext';

interface Device {
  id: string;
  name: string;
  ip: string;
  status: 'online' | 'offline';
  saved?: boolean;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { socket, isConnected, bridgeStatus } = useSocket();
  const { user } = useAuth();
  const [devices, setDevices] = useState<Device[]>([]);
  const [savedDevices, setSavedDevices] = useState<Device[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    if (user) {
      loadSavedDevices();
    } else {
      setSavedDevices([]);
    }
  }, [user]);

  const loadSavedDevices = async () => {
    if (!user) return;
    try {
      const saved = localStorage.getItem(`nexus_devices_${user.uid}`);
      if (saved) {
        setSavedDevices(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Failed to load devices', error);
    }
  };

  useEffect(() => {
    if (socket) {
      socket.on('devices_found', (foundDevices: Device[]) => {
        // Merge found devices with saved devices to mark which ones are saved
        const merged = foundDevices.map(fd => ({
          ...fd,
          saved: savedDevices.some(sd => sd.id === fd.id)
        }));
        
        // Update status of saved devices if they were found
        const updatedSaved = savedDevices.map(sd => ({
          ...sd,
          status: foundDevices.some(fd => fd.id === sd.id) ? 'online' : 'offline'
        }));
        
        setDevices(merged);
        setSavedDevices(updatedSaved);
        setIsScanning(false);
      });
    }
    return () => {
      if (socket) socket.off('devices_found');
    };
  }, [socket, savedDevices]);

  const scanNetwork = () => {
    if (!socket) return;
    setIsScanning(true);
    socket.emit('scan_devices');
  };

  const connectToDevice = (id: string) => {
    navigate(`/remote/${id}`);
  };

  const saveDevice = async (device: Device, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      navigate('/settings');
      return;
    }
    
    try {
      const newDevice = { ...device, saved: true, status: 'offline' as const };
      const updated = [...savedDevices.filter(d => d.id !== device.id), newDevice];
      localStorage.setItem(`nexus_devices_${user.uid}`, JSON.stringify(updated));
      
      // Update local state
      setDevices(prev => prev.map(d => d.id === device.id ? { ...d, saved: true } : d));
      loadSavedDevices();
    } catch (error) {
      console.error('Failed to save device', error);
    }
  };

  // Combine saved devices (that might be offline) with newly scanned devices
  const displayDevices = [...savedDevices];
  devices.forEach(d => {
    if (!displayDevices.some(sd => sd.id === d.id)) {
      displayDevices.push(d);
    }
  });

  return (
    <div className="min-h-screen bg-black text-white p-6 relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-900/20 to-transparent pointer-events-none" />
      
      <header className="flex justify-between items-center mb-10 relative z-10 pt-4">
        <div>
          <h1 className="text-2xl font-bold">Devices</h1>
          <div className="flex flex-col gap-1 mt-1">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-xs text-white/50">{isConnected ? 'Cloud Connected' : 'Cloud Disconnected'}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${bridgeStatus === 'online' ? 'bg-blue-500' : 'bg-orange-500'}`} />
              <span className="text-xs text-white/50">{bridgeStatus === 'online' ? 'Local Bridge Active' : 'Local Bridge Offline'}</span>
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => navigate('/settings')} className="rounded-full bg-white/5 border border-white/10">
          <Settings className="w-5 h-5" />
        </Button>
      </header>

      <div className="relative z-10 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider">Available TVs</h2>
          <Button 
            variant="glass" 
            size="sm" 
            onClick={scanNetwork}
            disabled={isScanning}
            className="rounded-full text-xs h-8"
          >
            {isScanning ? (
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                <Search className="w-3 h-3 mr-2" />
              </motion.div>
            ) : (
              <Search className="w-3 h-3 mr-2" />
            )}
            {isScanning ? 'Scanning...' : 'Scan'}
          </Button>
        </div>

        {bridgeStatus === 'offline' ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center border border-orange-500/20 rounded-3xl bg-orange-500/5">
            <Wifi className="w-12 h-12 text-orange-400/50 mb-4" />
            <h3 className="text-lg font-medium text-orange-100 mb-2">Local Bridge Offline</h3>
            <p className="text-sm text-orange-200/60 mb-6">
              To control TVs on your local network, you need to run the Companion Bridge on a computer connected to the same Wi-Fi as your TVs.
            </p>
            <Button variant="outline" className="border-orange-500/30 text-orange-300 hover:bg-orange-500/10">
              Download Bridge
            </Button>
          </div>
        ) : displayDevices.length === 0 && !isScanning ? (
          <div className="flex flex-col items-center justify-center py-20 text-center border border-white/5 rounded-3xl bg-white/[0.02]">
            <Wifi className="w-12 h-12 text-white/20 mb-4" />
            <p className="text-white/60 mb-4">No devices found on your network</p>
            <Button variant="secondary" onClick={scanNetwork}>Scan Network</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {displayDevices.map((device, i) => (
              <motion.div
                key={device.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => device.status === 'online' && connectToDevice(device.id)}
                className={`p-4 rounded-2xl border backdrop-blur-md flex items-center justify-between transition-all ${
                  device.status === 'online' 
                    ? 'bg-white/5 border-white/10 hover:bg-white/10 cursor-pointer' 
                    : 'bg-white/[0.02] border-white/5 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${device.status === 'online' ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-white/40'}`}>
                    <Tv className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-medium">{device.name}</h3>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-white/50">{device.ip}</p>
                      {device.status === 'offline' && <span className="text-[10px] text-red-400 bg-red-400/10 px-1.5 py-0.5 rounded">Offline</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!device.saved && device.status === 'online' && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={(e) => saveDevice(device, e)}
                      className="w-8 h-8 rounded-full hover:bg-white/10 text-white/50 hover:text-white"
                    >
                      <Save className="w-4 h-4" />
                    </Button>
                  )}
                  {device.status === 'online' && (
                    <ChevronRight className="w-5 h-5 text-white/30" />
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* AI Suggestions Panel */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12 p-5 rounded-3xl bg-gradient-to-br from-purple-900/20 to-blue-900/20 border border-purple-500/20 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 blur-[50px]" />
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <h3 className="font-medium text-purple-100">Smart Suggestions</h3>
          </div>
          <p className="text-sm text-white/60 mb-4">
            "You usually open YouTube around this time. Want me to turn on the Living Room TV?"
          </p>
          <Button variant="glass" className="w-full bg-purple-500/20 hover:bg-purple-500/30 border-purple-500/30">
            Execute Routine
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
