'use client';

import React, { useState, useEffect } from 'react';
import { TokenInfo, getTokenInfo, formatTokenAmount, formatAddress } from '@/lib/stacks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, ExternalLink, Calendar, User, Hash } from 'lucide-react';

interface TokenListProps {
  refreshTrigger?: number;
}

export default function TokenList({ refreshTrigger }: TokenListProps) {
  const [tokens, setTokens] = useState<TokenInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTokenId, setSearchTokenId] = useState('');
  const [searchResult, setSearchResult] = useState<TokenInfo | null>(null);

  const handleSearch = async () => {
    if (!searchTokenId.trim()) return;
    
    setLoading(true);
    try {
      const tokenId = parseInt(searchTokenId);
      const token = await getTokenInfo(tokenId);
      setSearchResult(token);
    } catch (error) {
      console.error('Error searching token:', error);
      setSearchResult(null);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (blockHeight: number) => {
    // Approximate date based on block height (rough estimation)
    // In production, you'd want to use actual block timestamps
    return `Block #${blockHeight}`;
  };

  const getAssetTypeColor = (assetType: string) => {
    const colors: Record<string, string> = {
      'real-estate': 'bg-blue-100 text-blue-800',
      'equity': 'bg-green-100 text-green-800',
      'debt': 'bg-yellow-100 text-yellow-800',
      'revenue': 'bg-purple-100 text-purple-800',
      'commodity': 'bg-orange-100 text-orange-800',
      'other': 'bg-gray-100 text-gray-800',
    };
    return colors[assetType] || colors.other;
  };

  const TokenCard = ({ token }: { token: TokenInfo }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{token.name}</h3>
          <p className="text-sm text-gray-500">Symbol: {token.symbol}</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAssetTypeColor(token.assetType)}`}>
            {token.assetType.replace('-', ' ').toUpperCase()}
          </span>
          {token.isActive ? (
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
              Active
            </span>
          ) : (
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
              Inactive
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center space-x-2">
          <Hash className="h-4 w-4 text-gray-400" />
          <div>
            <p className="text-xs text-gray-500">Token ID</p>
            <p className="text-sm font-medium">{token.tokenId}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div>
            <p className="text-xs text-gray-500">Total Supply</p>
            <p className="text-sm font-medium">{formatTokenAmount(token.totalSupply)}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <User className="h-4 w-4 text-gray-400" />
          <div>
            <p className="text-xs text-gray-500">Issuer</p>
            <p className="text-sm font-medium">{formatAddress(token.issuer)}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Calendar className="h-4 w-4 text-gray-400" />
          <div>
            <p className="text-xs text-gray-500">Created</p>
            <p className="text-sm font-medium">{formatDate(token.createdAt)}</p>
          </div>
        </div>
      </div>

      {token.metadataUri && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(token.metadataUri, '_blank')}
            className="w-full"
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            View Metadata
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Token Explorer</h2>
        <p className="text-gray-600">Search and browse RWA tokens on the platform</p>
      </div>

      {/* Search Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <div className="flex items-end space-x-4">
          <div className="flex-1">
            <Label htmlFor="tokenId">Search by Token ID</Label>
            <Input
              id="tokenId"
              type="number"
              value={searchTokenId}
              onChange={(e) => setSearchTokenId(e.target.value)}
              placeholder="Enter token ID (e.g., 1)"
              min="1"
            />
          </div>
          <Button
            onClick={handleSearch}
            disabled={loading || !searchTokenId.trim()}
          >
            <Search className="mr-2 h-4 w-4" />
            {loading ? 'Searching...' : 'Search'}
          </Button>
        </div>
      </div>

      {/* Search Results */}
      {searchResult && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Search Result</h3>
          <TokenCard token={searchResult} />
        </div>
      )}

      {searchTokenId && !searchResult && !loading && (
        <div className="mb-8 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <p className="text-yellow-800">No token found with ID: {searchTokenId}</p>
        </div>
      )}

      {/* Recent Tokens Placeholder */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Tokens</h3>
        <div className="bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 p-8 text-center">
          <p className="text-gray-500 mb-2">No recent tokens to display</p>
          <p className="text-sm text-gray-400">
            Recent tokens will appear here once they are created and indexed
          </p>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 rounded-lg p-6">
        <h3 className="text-sm font-medium text-blue-900 mb-2">How to use Token Explorer:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Enter a token ID in the search box to find specific tokens</li>
          <li>• Token IDs start from 1 and increment for each new token created</li>
          <li>• Click "View Metadata" to see additional token information (if available)</li>
          <li>• Active tokens are currently tradeable, inactive tokens are not</li>
        </ul>
      </div>
    </div>
  );
}