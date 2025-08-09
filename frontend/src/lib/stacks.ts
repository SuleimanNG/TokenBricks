import { 
  AppConfig, 
  UserSession, 
  showConnect,
  openContractCall,
  StacksNetwork,
  StacksTestnet,
  StacksMainnet
} from '@stacks/connect';
import {
  AnchorMode,
  PostConditionMode,
  stringAsciiCV,
  uintCV,
  someCV,
  noneCV,
  principalCV,
  contractPrincipalCV,
  callReadOnlyFunction,
  cvToJSON,
  ClarityValue
} from '@stacks/transactions';
import { StacksNetworkName } from '@stacks/network';

// App configuration
const appConfig = new AppConfig(['store_write', 'publish_data']);
export const userSession = new UserSession({ appConfig });

// Network configuration
export const getStacksNetwork = (): StacksNetwork => {
  const networkName = process.env.NEXT_PUBLIC_STACKS_NETWORK as StacksNetworkName || 'testnet';
  return networkName === 'mainnet' ? new StacksMainnet() : new StacksTestnet();
};

// Contract configuration
export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM';
export const CONTRACT_NAME = 'TokenFactory';

// Types
export interface TokenInfo {
  tokenId: number;
  name: string;
  symbol: string;
  totalSupply: number;
  assetType: string;
  issuer: string;
  createdAt: number;
  metadataUri?: string;
  isActive: boolean;
}

export interface CreateTokenParams {
  name: string;
  symbol: string;
  totalSupply: number;
  assetType: string;
  metadataUri?: string;
}

// Wallet connection
export const connectWallet = () => {
  showConnect({
    appDetails: {
      name: 'TokenBricks',
      icon: '/logo.png',
    },
    redirectTo: '/',
    onFinish: () => {
      window.location.reload();
    },
    userSession,
  });
};

// Contract interaction functions
export const createRWAToken = async (params: CreateTokenParams) => {
  const { name, symbol, totalSupply, assetType, metadataUri } = params;
  
  const functionArgs = [
    stringAsciiCV(name),
    stringAsciiCV(symbol),
    uintCV(totalSupply),
    stringAsciiCV(assetType),
    metadataUri ? someCV(stringAsciiCV(metadataUri)) : noneCV()
  ];

  const options = {
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: 'create-rwa-token',
    functionArgs,
    network: getStacksNetwork(),
    anchorMode: AnchorMode.Any,
    postConditionMode: PostConditionMode.Allow,
    onFinish: (data: any) => {
      console.log('Transaction submitted:', data);
    },
    onCancel: () => {
      console.log('Transaction cancelled');
    },
  };

  await openContractCall(options);
};

export const authorizeIssuer = async (issuerAddress: string) => {
  const functionArgs = [principalCV(issuerAddress)];

  const options = {
    contractAddress: CONTRACT_ADDRESS,
    contractName: CONTRACT_NAME,
    functionName: 'authorize-issuer',
    functionArgs,
    network: getStacksNetwork(),
    anchorMode: AnchorMode.Any,
    postConditionMode: PostConditionMode.Allow,
    onFinish: (data: any) => {
      console.log('Issuer authorization submitted:', data);
    },
  };

  await openContractCall(options);
};

// Read-only functions
export const getTokenInfo = async (tokenId: number): Promise<TokenInfo | null> => {
  try {
    const result = await callReadOnlyFunction({
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: 'get-token-info',
      functionArgs: [uintCV(tokenId)],
      network: getStacksNetwork(),
      senderAddress: CONTRACT_ADDRESS,
    });

    const resultJson = cvToJSON(result);
    
    if (resultJson.value === null) {
      return null;
    }

    const tokenData = resultJson.value;
    return {
      tokenId,
      name: tokenData.name.value,
      symbol: tokenData.symbol.value,
      totalSupply: parseInt(tokenData['total-supply'].value),
      assetType: tokenData['asset-type'].value,
      issuer: tokenData.issuer.value,
      createdAt: parseInt(tokenData['created-at'].value),
      metadataUri: tokenData['metadata-uri'].value?.value,
      isActive: tokenData['is-active'].value,
    };
  } catch (error) {
    console.error('Error fetching token info:', error);
    return null;
  }
};

export const getTokenBySymbol = async (symbol: string): Promise<TokenInfo | null> => {
  try {
    const result = await callReadOnlyFunction({
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: 'get-token-by-symbol',
      functionArgs: [stringAsciiCV(symbol)],
      network: getStacksNetwork(),
      senderAddress: CONTRACT_ADDRESS,
    });

    const resultJson = cvToJSON(result);
    
    if (resultJson.value === null) {
      return null;
    }

    const tokenData = resultJson.value;
    return {
      tokenId: parseInt(tokenData['token-id']?.value || '0'),
      name: tokenData.name.value,
      symbol: tokenData.symbol.value,
      totalSupply: parseInt(tokenData['total-supply'].value),
      assetType: tokenData['asset-type'].value,
      issuer: tokenData.issuer.value,
      createdAt: parseInt(tokenData['created-at'].value),
      metadataUri: tokenData['metadata-uri'].value?.value,
      isActive: tokenData['is-active'].value,
    };
  } catch (error) {
    console.error('Error fetching token by symbol:', error);
    return null;
  }
};

export const isIssuerAuthorized = async (issuerAddress: string): Promise<boolean> => {
  try {
    const result = await callReadOnlyFunction({
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: 'is-issuer-authorized',
      functionArgs: [principalCV(issuerAddress)],
      network: getStacksNetwork(),
      senderAddress: CONTRACT_ADDRESS,
    });

    const resultJson = cvToJSON(result);
    return resultJson.value === true;
  } catch (error) {
    console.error('Error checking issuer authorization:', error);
    return false;
  }
};

export const getContractStatus = async () => {
  try {
    const result = await callReadOnlyFunction({
      contractAddress: CONTRACT_ADDRESS,
      contractName: CONTRACT_NAME,
      functionName: 'get-contract-status',
      network: getStacksNetwork(),
      senderAddress: CONTRACT_ADDRESS,
    });

    const resultJson = cvToJSON(result);
    return {
      paused: resultJson.value.paused.value,
      nextTokenId: parseInt(resultJson.value['next-token-id'].value),
      contractOwner: resultJson.value['contract-owner'].value,
    };
  } catch (error) {
    console.error('Error fetching contract status:', error);
    return null;
  }
};

// Utility functions
export const formatAddress = (address: string): string => {
  if (address.length <= 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatTokenAmount = (amount: number): string => {
  return new Intl.NumberFormat().format(amount);
};