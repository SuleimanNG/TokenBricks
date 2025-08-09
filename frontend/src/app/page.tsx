'use client';

import React, { useState } from 'react';
import WalletConnection from '@/components/TokenFactory/WalletConnection';
import CreateTokenForm from '@/components/TokenFactory/CreateTokenForm';
import TokenList from '@/components/TokenFactory/TokenList';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Home() {
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [userAddress, setUserAddress] = useState<string>('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleConnectionChange = (connected: boolean, address?: string) => {
    setIsWalletConnected(connected);
    setUserAddress(address || '');
  };

  const handleTokenCreated = (tokenId: number) => {
    console.log('Token created with ID:', tokenId);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleTokenError = (error: string) => {
    console.error('Token creation error:', error);
    // In a real app, you'd show a toast notification here
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">TokenBricks</h1>
              <p className="text-gray-600">Digital Asset Platform for Real-World Assets</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">Stacks Testnet</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Wallet Connection */}
        <div className="mb-8">
          <WalletConnection onConnectionChange={handleConnectionChange} />
        </div>

        {/* Main Interface */}
        <Tabs defaultValue="create" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="create">Create Token</TabsTrigger>
            <TabsTrigger value="explore">Explore Tokens</TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="space-y-6">
            {isWalletConnected ? (
              <CreateTokenForm
                onSuccess={handleTokenCreated}
                onError={handleTokenError}
              />
            ) : (
              <div className="text-center py-12">
                <div className="max-w-md mx-auto">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Connect Your Wallet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    You need to connect your Stacks wallet to create RWA tokens on the platform.
                  </p>
                  <div className="bg-blue-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-blue-900 mb-2">Requirements:</h4>
                    <ul className="text-sm text-blue-800 space-y-1 text-left">
                      <li>• Stacks wallet (Hiro Wallet or Xverse)</li>
                      <li>• Authorized issuer status</li>
                      <li>• Sufficient STX for transaction fees</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="explore" className="space-y-6">
            <TokenList refreshTrigger={refreshTrigger} />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p className="mb-2">TokenBricks - Tokenizing Real-World Assets on Stacks</p>
            <p className="text-sm">
              Built with Clarity smart contracts, Next.js, and Tailwind CSS
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}