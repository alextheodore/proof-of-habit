// Simulating Move Object ID
export type ObjectID = string;
export type Address = string;

// Simulating the 'Habit' Move Resource/Object
export interface HabitObject {
  id: ObjectID;
  owner: Address;
  name: string;
  description: string;
  category: 'Health' | 'Productivity' | 'Mindfulness' | 'Skill';
  streak: number;
  level: number;
  totalCheckIns: number;
  lastCheckInTimestamp: number; // ms timestamp
  createdAt: number; // ms timestamp
  nftImage?: string; // Visual representation of the object
  streakFreezeActive: boolean;
  lastFreezePurchaseTimestamp: number;
}

// Verification result from Gemini
export interface VerificationResult {
  verified: boolean;
  reason: string;
  confidence: number;
}

export interface WalletState {
  connected: boolean;
  address: Address | null;
  balance: number; // Simulated IOTA token balance
}

export enum GameAction {
  CHECK_IN = 'CHECK_IN',
  MINT = 'MINT',
}

// Extend window for EIP-1193 providers (MetaMask, IOTA Wallet, etc)
declare global {
  interface Window {
    ethereum?: any;
  }
}