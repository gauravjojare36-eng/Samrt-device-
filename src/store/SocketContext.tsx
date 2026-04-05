import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface SocketContextProps {
  socket: Socket | null;
  isConnected: boolean;
  bridgeStatus: 'online' | 'offline';
}

const SocketContext = createContext<SocketContextProps>({ 
  socket: null, 
  isConnected: false,
  bridgeStatus: 'offline'
});

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [bridgeStatus, setBridgeStatus] = useState<'online' | 'offline'>('offline');

  useEffect(() => {
    // Connect with UI authentication type
    const newSocket = io({
      auth: { type: 'ui', code: '0000' } // Default pairing code for prototype
    });
    
    newSocket.on('connect', () => {
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      setBridgeStatus('offline');
    });

    newSocket.on('bridge_status', (status) => {
      setBridgeStatus(status);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, isConnected, bridgeStatus }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
