import { Property } from './data/monopolyData';

export interface PropertyState {
  id: string;
  ownerId: string | null;
  buildings: number; // 0 to 5 (1-4 BHK, 5 = Villa)
  isMortgaged: boolean;
}

export type PlayerStatus = 'ACTIVE' | 'DECLARED' | 'BANKRUPT' | 'GOLD' | 'SILVER' | 'BRONZE';

export interface Player {
  id: string;
  name: string;
  pin: string; // 4-digit PIN
  token: {
    name: string;
    icon: string;
    color: string;
  };
  position: number; // 0 to 39
  money: number;
  properties: string[]; // IDs of properties owned
  getOutOfJailFreeCards: ('CHANCE' | 'COMMUNITY_CHEST')[];
  isJailed: boolean;
  jailTurns: number;
  lastRoll?: [number, number];
  orderRoll?: number;
  rank?: number;
  isBankrupt?: boolean;
  isDeclaredBankrupt?: boolean;
  bankruptcyRecipientId?: string;
  status?: PlayerStatus;
}

export interface SaveData {
  players: Player[];
  status: GameStatus;
  currentPlayerIndex: number;
  hasRolled: boolean;
  doublesCount: number;
  bankCash: number;
  propertyStates: Record<string, PropertyState>;
  notifications: Record<string, GameNotification[]>;
  chanceDeck: any[];
  communityChestDeck: any[];
  waitingForDraw?: 'CHANCE' | 'COMMUNITY_CHEST' | null;
  timestamp: number;
}

export interface GameNotification {
  id: string;
  appId: 'tnpay' | 'assets' | 'jail' | 'about' | 'bankruptcy';
  title: string;
  message: string;
  type: 'payment' | 'info' | 'alert';
  data?: {
    amount?: number;
    recipientId?: string; // 'bank' or player ID
    propertyId?: string;
  };
  timestamp: number;
}

export type GameStatus = 'setup' | 'deciding_order' | 'playing' | 'game_over';
