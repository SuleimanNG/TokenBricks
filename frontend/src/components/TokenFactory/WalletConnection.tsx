'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { connectWallet, userSession, formatAddress } from '@/lib/stacks';
import { Wallet, LogOut } from 'lucide-react';

interface WalletConnectionProps {
  onConnectionChange?: (isConnected: boolean, address?: string) => void;
}

export default function WalletConnection({ onConnectionChange }: WalletConnectionProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [userAddress, setUserAddress] = useState<string>('');

  useEffect(() => {
    const checkConnection = () => {
      if (userSession.isUserSignedIn()) {
        const userData = userSession.loadUserData();
        const address = userData.profile.stxAddress.testnet || userData.profile.stxAddress.mainnet;
        setIsConnected(true);
        setUserAddress(address);
        onConnectionChange?.(true, address);
      } else {
        setIsConnected(false);
        setUserAddress('');
        onConnectionChange?.(false);
      }
    };

    checkConnection();
    
    // Check connection status periodically
    const interval = setInterval(checkConnection, 1000);
    
    return () => clearInterval(interval);
  }, [onConnectionChange]);

  const handleConnect = () => {
    connectWallet();
  };

  const handleDisconnect = () => {
    userSession.signUserOut();
    setIsConnected(false);
    setUserAddress('');
    onConnectionChange?.(false);
    window.location.reload();
  };

  if (isConnected) {
    return (
      <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-lg border border-green-200">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span className="text-sm font-medium text-green-800">Connected</span>
        </div>
        <div className="flex-1">
          <p className="text-sm text-green-700">
            {formatAddress(userAddress)}
          </p>
        </div>
        <Button
          onClick={handleDisconnect}
          variant="outline"
          size="sm"
          className="text-green-700 border-green-300 hover:bg-green-100"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200">
      <div className="flex items-center space-x-2">
        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
        <div>
          <p className="text-sm font-medium text-yellow-800">Wallet Not Connected</p>
          <p className="text-xs text-yellow-600">Connect your Stacks wallet to create tokens</p>
        </div>
      </div>
      <Button
        onClick={handleConnect}
        className="bg-yellow-600 hover:bg-yellow-700 text-white"
      >
        <Wallet className="mr-2 h-4 w-4" />
        Connect Wallet
      </Button>
    </div>
  );
}