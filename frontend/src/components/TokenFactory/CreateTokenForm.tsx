'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createRWAToken, CreateTokenParams } from '@/lib/stacks';
import { Loader2, Plus } from 'lucide-react';

interface CreateTokenFormProps {
  onSuccess?: (tokenId: number) => void;
  onError?: (error: string) => void;
}

const ASSET_TYPES = [
  { value: 'real-estate', label: 'Real Estate' },
  { value: 'equity', label: 'Equity Shares' },
  { value: 'debt', label: 'Debt Instruments' },
  { value: 'revenue', label: 'Revenue Streams' },
  { value: 'commodity', label: 'Commodities' },
  { value: 'other', label: 'Other' },
];

export default function CreateTokenForm({ onSuccess, onError }: CreateTokenFormProps) {
  const [formData, setFormData] = useState<CreateTokenParams>({
    name: '',
    symbol: '',
    totalSupply: 0,
    assetType: 'real-estate',
    metadataUri: '',
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<CreateTokenParams>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<CreateTokenParams> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Token name is required';
    } else if (formData.name.length > 50) {
      newErrors.name = 'Token name must be 50 characters or less';
    }

    if (!formData.symbol.trim()) {
      newErrors.symbol = 'Token symbol is required';
    } else if (formData.symbol.length > 10) {
      newErrors.symbol = 'Token symbol must be 10 characters or less';
    } else if (!/^[A-Z0-9]+$/.test(formData.symbol)) {
      newErrors.symbol = 'Token symbol must contain only uppercase letters and numbers';
    }

    if (!formData.totalSupply || formData.totalSupply <= 0) {
      newErrors.totalSupply = 'Total supply must be greater than 0';
    }

    if (!formData.assetType) {
      newErrors.assetType = 'Asset type is required';
    }

    if (formData.metadataUri && formData.metadataUri.length > 200) {
      newErrors.metadataUri = 'Metadata URI must be 200 characters or less';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const tokenParams: CreateTokenParams = {
        ...formData,
        metadataUri: formData.metadataUri?.trim() || undefined,
      };
      
      await createRWAToken(tokenParams);
      
      // Reset form on success
      setFormData({
        name: '',
        symbol: '',
        totalSupply: 0,
        assetType: 'real-estate',
        metadataUri: '',
      });
      
      onSuccess?.(1); // We don't get the actual token ID from the transaction immediately
    } catch (error) {
      console.error('Error creating token:', error);
      onError?.(error instanceof Error ? error.message : 'Failed to create token');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof CreateTokenParams, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Create RWA Token</h2>
        <p className="text-gray-600">
          Tokenize your real-world asset on the Stacks blockchain
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Token Name */}
        <div className="space-y-2">
          <Label htmlFor="name">Token Name *</Label>
          <Input
            id="name"
            type="text"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            placeholder="e.g., Manhattan Real Estate Token"
            maxLength={50}
            className={errors.name ? 'border-red-500' : ''}
          />
          {errors.name && (
            <p className="text-sm text-red-600">{errors.name}</p>
          )}
        </div>

        {/* Token Symbol */}
        <div className="space-y-2">
          <Label htmlFor="symbol">Token Symbol *</Label>
          <Input
            id="symbol"
            type="text"
            value={formData.symbol}
            onChange={(e) => handleInputChange('symbol', e.target.value.toUpperCase())}
            placeholder="e.g., MRET"
            maxLength={10}
            className={errors.symbol ? 'border-red-500' : ''}
          />
          {errors.symbol && (
            <p className="text-sm text-red-600">{errors.symbol}</p>
          )}
        </div>

        {/* Total Supply */}
        <div className="space-y-2">
          <Label htmlFor="totalSupply">Total Supply *</Label>
          <Input
            id="totalSupply"
            type="number"
            value={formData.totalSupply || ''}
            onChange={(e) => handleInputChange('totalSupply', parseInt(e.target.value) || 0)}
            placeholder="e.g., 1000000"
            min="1"
            className={errors.totalSupply ? 'border-red-500' : ''}
          />
          {errors.totalSupply && (
            <p className="text-sm text-red-600">{errors.totalSupply}</p>
          )}
        </div>

        {/* Asset Type */}
        <div className="space-y-2">
          <Label htmlFor="assetType">Asset Type *</Label>
          <select
            id="assetType"
            value={formData.assetType}
            onChange={(e) => handleInputChange('assetType', e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {ASSET_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          {errors.assetType && (
            <p className="text-sm text-red-600">{errors.assetType}</p>
          )}
        </div>

        {/* Metadata URI */}
        <div className="space-y-2">
          <Label htmlFor="metadataUri">Metadata URI (Optional)</Label>
          <Input
            id="metadataUri"
            type="url"
            value={formData.metadataUri}
            onChange={(e) => handleInputChange('metadataUri', e.target.value)}
            placeholder="https://example.com/metadata.json"
            maxLength={200}
            className={errors.metadataUri ? 'border-red-500' : ''}
          />
          {errors.metadataUri && (
            <p className="text-sm text-red-600">{errors.metadataUri}</p>
          )}
          <p className="text-sm text-gray-500">
            Optional URL pointing to additional token metadata (JSON format)
          </p>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full"
          size="lg"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating Token...
            </>
          ) : (
            <>
              <Plus className="mr-2 h-4 w-4" />
              Create RWA Token
            </>
          )}
        </Button>
      </form>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="text-sm font-medium text-blue-900 mb-2">Important Notes:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• You must be an authorized issuer to create tokens</li>
          <li>• Token symbols must be unique across the platform</li>
          <li>• This action will require a blockchain transaction</li>
          <li>• Make sure your wallet is connected and has sufficient STX for fees</li>
        </ul>
      </div>
    </div>
  );
}