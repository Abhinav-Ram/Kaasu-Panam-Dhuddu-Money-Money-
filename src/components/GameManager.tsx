import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TOKENS } from './Tokens';
import { Player, GameStatus, GameNotification, PropertyState, SaveData } from '../types';
import Board from './Board';
import { Phone } from './Phone';
import { Bank } from './Bank';
import { BOARD_DATA, Property } from '../data/monopolyData';
import { Dices, UserPlus, Play, RotateCcw, User, Landmark, Trophy, Smartphone, ArrowRight, Search } from 'lucide-react';

import { PropertyCard, RailwayCard, UtilityCard, EventCard } from './GameCard';
import { CHANCE_CARDS, COMMUNITY_CHEST_CARDS, Card as CardData } from '../data/monopolyData';
import { GameStateDashboard } from './GameStateDashboard';
import { RankingDashboard } from './RankingDashboard';
import { CardListDashboard } from './CardListDashboard';
import { convertToExportData } from '../utils/saveUtils';
import { MagnifierGlass } from './MagnifierGlass';

interface GameManagerProps {
  isTestLab?: boolean;
  initialState?: {
    players: Player[];
    status: GameStatus;
    currentPlayerIndex: number;
    hasRolled?: boolean;
    doublesCount?: number;
    bankCash: number;
    notifications: Record<string, GameNotification[]>;
    chanceDeck?: CardData[];
    communityChestDeck?: CardData[];
    waitingForDraw?: 'CHANCE' | 'COMMUNITY_CHEST' | null;
    propertyStates?: Record<string, PropertyState>;
  };
  onReset?: () => void;
}

const shuffle = <T,>(array: T[]): T[] => {
  const next = [...array];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
};

export const GameManager: React.FC<GameManagerProps> = ({ initialState, onReset, isTestLab }) => {
  const [status, setStatus] = useState<GameStatus>(initialState?.status || 'setup');
  const [playerCount, setPlayerCount] = useState(initialState?.players.length || 2);
  const [players, setPlayers] = useState<Player[]>(initialState?.players || []);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(initialState?.currentPlayerIndex || 0);
  const [dice, setDice] = useState<[number, number]>([1, 1]);
  const [isRolling, setIsRolling] = useState(false);
  const [hasRolled, setHasRolled] = useState(initialState?.hasRolled || false);
  const [doublesCount, setDoublesCount] = useState(initialState?.doublesCount || 0);
  const [diceMode, setDiceMode] = useState<'auto' | 'manual'>('auto');
  const [manualDiceValues, setManualDiceValues] = useState<[number, number]>([3, 4]);
  const [message, setMessage] = useState(initialState ? "Scenario Loaded!" : "Welcome to Kaasu, Panam, Dhuddu, Money Money!");
  const [bankCash, setBankCash] = useState(initialState?.bankCash || 20580);
  const [notifications, setNotifications] = useState<Record<string, GameNotification[]>>(initialState?.notifications || {});
  const [activeDevice, setActiveDevice] = useState<string | null>(null); // playerId or 'bank'
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedSquareId, setSelectedSquareId] = useState<string | null>(null);
  const [showStateDashboard, setShowStateDashboard] = useState(false);
  const [showRankingDashboard, setShowRankingDashboard] = useState(false);
  const [showCardListDashboard, setShowCardListDashboard] = useState<{ title: string; cards: CardData[]; type: 'CHANCE' | 'COMMUNITY_CHEST' } | null>(null);
  const [magnifierActive, setMagnifierActive] = useState(false);
  
  const [chanceDeck, setChanceDeck] = useState<CardData[]>(initialState?.chanceDeck || shuffle(CHANCE_CARDS));
  const [communityChestDeck, setCommunityChestDeck] = useState<CardData[]>(initialState?.communityChestDeck || shuffle(COMMUNITY_CHEST_CARDS));
  const [drawnCard, setDrawnCard] = useState<{ card: CardData; type: 'CHANCE' | 'COMMUNITY_CHEST' } | null>(null);
  const [waitingForDraw, setWaitingForDraw] = useState<'CHANCE' | 'COMMUNITY_CHEST' | null>(initialState?.waitingForDraw || null);

  const [propertyStates, setPropertyStates] = useState<Record<string, PropertyState>>(
    initialState?.propertyStates || 
    BOARD_DATA.reduce((acc, space) => {
      if (space.type === 'PROPERTY' || space.type === 'RAILWAY' || space.type === 'UTILITY') {
        const owner = initialState?.players.find(p => p.properties.includes(space.id));
        acc[space.id] = {
          id: space.id,
          ownerId: owner?.id || null,
          buildings: 0,
          isMortgaged: false
        };
      }
      return acc;
    }, {} as Record<string, PropertyState>)
  );

  // Setup state
  const [setupStep, setSetupStep] = useState(0); // 0: count, 1: details
  const [tempPlayers, setTempPlayers] = useState<{ name: string; pin: string; tokenIdx: number }[]>([]);

  useEffect(() => {
    if (setupStep === 1) {
      setTempPlayers(Array.from({ length: playerCount }).map((_, i) => ({
        name: `Player ${i + 1}`,
        pin: '',
        tokenIdx: i
      })));
    }
  }, [setupStep, playerCount]);

  // Sync player statuses
  useEffect(() => {
    setPlayers(currentPlayers => {
      let hasChanges = false;
      const nextPlayers = currentPlayers.map(p => {
        let newStatus: Player['status'] = 'ACTIVE';
        if (p.isBankrupt) {
          newStatus = 'BANKRUPT';
        } else if (p.isDeclaredBankrupt) {
          newStatus = 'DECLARED';
        } else if (p.rank === 1) {
          newStatus = 'GOLD';
        } else if (p.rank === 2) {
          newStatus = 'SILVER';
        } else if (p.rank === 3) {
          newStatus = 'BRONZE';
        }
        
        if (p.status !== newStatus) {
          hasChanges = true;
          return { ...p, status: newStatus };
        }
        return p;
      });
      
      return hasChanges ? nextPlayers : currentPlayers;
    });
  }, [players]);

  const addNotification = (playerId: string, notif: Omit<GameNotification, 'id' | 'timestamp'>) => {
    const newNotif: GameNotification = {
      ...notif,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };
    setNotifications(prev => ({
      ...prev,
      [playerId]: [...(prev[playerId] || []), newNotif]
    }));
  };

  const clearNotification = (playerId: string, notifId: string) => {
    setNotifications(prev => ({
      ...prev,
      [playerId]: (prev[playerId] || []).filter(n => n.id !== notifId)
    }));
  };

  // Auto-save logic
  useEffect(() => {
    if (isTestLab) return;
    
    if (status === 'game_over') {
      localStorage.removeItem('kpdmm_latest_game');
      return;
    }

    if (status === 'playing' || status === 'deciding_order') {
      const saveData: SaveData = {
        players,
        status,
        currentPlayerIndex,
        hasRolled,
        doublesCount,
        bankCash,
        propertyStates,
        notifications,
        chanceDeck,
        communityChestDeck,
        waitingForDraw,
        timestamp: Date.now()
      };
      const exportData = convertToExportData(saveData);
      localStorage.setItem('kpdmm_latest_game', JSON.stringify(exportData));
    }
  }, [players, status, currentPlayerIndex, hasRolled, doublesCount, bankCash, propertyStates, notifications, chanceDeck, communityChestDeck, waitingForDraw, isTestLab]);

  const handleStartSetup = () => {
    setSetupStep(1);
  };

  const handleCompleteSetup = () => {
    const tokenIndices = tempPlayers.map(tp => tp.tokenIdx);
    const uniqueTokens = new Set(tokenIndices);
    if (uniqueTokens.size !== tempPlayers.length) {
      alert("Each player must choose a unique token!");
      return;
    }

    const hasEmptyPin = tempPlayers.some(tp => tp.pin.length !== 4);
    if (hasEmptyPin) {
      alert("Each player must have a 4-digit PIN!");
      return;
    }

    const newPlayers: Player[] = tempPlayers.map((tp, i) => ({
      id: `p${i}`,
      name: tp.name,
      pin: tp.pin || '1234',
      token: TOKENS[tp.tokenIdx],
      position: 0,
      money: 1500,
      properties: [],
      getOutOfJailFreeCards: [],
      isJailed: false,
      jailTurns: 0,
    }));
    setPlayers(newPlayers);
    setBankCash(20580 - (newPlayers.length * 1500));
    setStatus('deciding_order');
    setMessage("Roll the dice to decide the playing order!");
  };

  const rollDice = () => {
    if (hasRolled && status === 'playing' && doublesCount === 0) {
      alert("You have already rolled this turn!");
      return;
    }

    setIsRolling(true);
    setTimeout(() => {
      let d1, d2;
      if (diceMode === 'auto') {
        d1 = Math.floor(Math.random() * 6) + 1;
        d2 = Math.floor(Math.random() * 6) + 1;
      } else {
        d1 = manualDiceValues[0];
        d2 = manualDiceValues[1];
      }
      setDice([d1, d2]);
      setIsRolling(false);
      
      if (status === 'deciding_order') {
        handleOrderRoll(d1 + d2);
      } else if (status === 'playing') {
        const player = players[currentPlayerIndex];
        const isDoubles = d1 === d2;

        if (player.isJailed) {
          if (isDoubles) {
            setMessage(`${player.name} rolled doubles and is free!`);
            setPlayers(prev => prev.map(p => p.id === player.id ? { ...p, isJailed: false, jailTurns: 0 } : p));
            handleMove(d1 + d2, 1, undefined, [d1, d2]);
            setHasRolled(true); // Turn ends after moving out of jail with doubles
          } else {
            const newTurns = player.jailTurns + 1;
            if (newTurns >= 3) {
              const paid = handleUpdateMoney(player.id, -200, 'bank');
              if (paid) {
                setMessage(`${player.name} spent 3 turns in jail. Paid ₹200 and is free!`);
                setPlayers(prev => prev.map(p => p.id === player.id ? { ...p, isJailed: false, jailTurns: 0 } : p));
                handleMove(d1 + d2, 1, undefined, [d1, d2]);
                setHasRolled(true);
              } else {
                setMessage(`${player.name} must pay ₹200 to leave jail, but has insufficient funds! Liquidate assets or declare bankruptcy.`);
                setPlayers(prev => prev.map(p => p.id === player.id ? { ...p, jailTurns: 3 } : p));
                setHasRolled(true);
              }
            } else {
              setMessage(`${player.name} is still in jail (${newTurns}/3 turns).`);
              setPlayers(prev => prev.map(p => p.id === player.id ? { ...p, jailTurns: newTurns } : p));
              setHasRolled(true);
            }
          }
        } else {
          if (isDoubles) {
            const nextDoublesCount = doublesCount + 1;
            if (nextDoublesCount === 3) {
              setMessage("THREE DOUBLES! Go to Jail!");
              setPlayers(prev => prev.map(p => p.id === player.id ? { ...p, isJailed: true, position: 10, jailTurns: 0 } : p));
              setDoublesCount(0);
              setHasRolled(true);
            } else {
              setMessage(`DOUBLES! Roll again! (${nextDoublesCount}/3)`);
              setDoublesCount(nextDoublesCount);
              handleMove(d1 + d2, 1, undefined, [d1, d2]);
              setHasRolled(false); // Can roll again
            }
          } else {
            setDoublesCount(0);
            handleMove(d1 + d2, 1, undefined, [d1, d2]);
            setHasRolled(true);
          }
        }
      }
    }, 600);
  };

  const handleOrderRoll = (total: number) => {
    const updatedPlayers = [...players];
    updatedPlayers[currentPlayerIndex].orderRoll = total;
    setPlayers(updatedPlayers);

    if (currentPlayerIndex < players.length - 1) {
      setCurrentPlayerIndex(currentPlayerIndex + 1);
      setMessage(`${players[currentPlayerIndex + 1].name}'s turn to roll for order.`);
    } else {
      const sorted = [...updatedPlayers].sort((a, b) => (b.orderRoll || 0) - (a.orderRoll || 0));
      setPlayers(sorted);
      setStatus('playing');
      setCurrentPlayerIndex(0);
      setMessage(`${sorted[0].name} goes first! Roll to move.`);
    }
  };

  const handleMove = (total: number, rentMultiplier: number = 1, utilityMultiplier?: number, currentDice?: [number, number]) => {
    const updatedPlayers = [...players];
    const player = updatedPlayers[currentPlayerIndex];
    const oldPos = player.position;
    const newPos = (oldPos + total + 40) % 40;
    
    const roll = currentDice || dice;
    player.position = newPos;
    player.lastRoll = roll;

    // Handle passing GO
    if (newPos < oldPos && total > 0) { // Only if moving forward
      player.money += 200;
      setBankCash(prev => prev - 200);
      addNotification(player.id, {
        appId: 'tnpay',
        title: 'TN State Bank',
        message: 'Salary Credited: ₹200 for passing GO!',
        type: 'info'
      });
    }

    const space = BOARD_DATA[newPos];
    const propState = propertyStates[space.id];

    // Handle Free Parking
    if (space.id === 'free_parking') {
      addNotification(player.id, {
        appId: 'assets',
        title: 'Happy Holidays!',
        message: 'You landed on Free Parking. Enjoy your vacation!',
        type: 'info'
      });
    }
    
    if (space.type === 'CHANCE') {
      setWaitingForDraw('CHANCE');
      setMessage(`${player.name}, draw a Nalla Naal card!`);
    } else if (space.type === 'COMMUNITY_CHEST') {
      setWaitingForDraw('COMMUNITY_CHEST');
      setMessage(`${player.name}, draw an Anjara Petti card!`);
    }

    // Handle Taxes
    if (space.id === 'income_tax') {
      addNotification(player.id, {
        appId: 'tnpay',
        title: 'GST Council',
        message: 'PAY GST: ₹200',
        type: 'payment',
        data: { amount: 200, recipientId: 'bank' }
      });
    } else if (space.id === 'luxury_tax') {
      addNotification(player.id, {
        appId: 'tnpay',
        title: 'Restaurant Tips',
        message: 'PAY TIPS: ₹100',
        type: 'payment',
        data: { amount: 100, recipientId: 'bank' }
      });
    }
    
    // Handle Properties
    if (space.type === 'PROPERTY' || space.type === 'RAILWAY' || space.type === 'UTILITY') {
      const owner = updatedPlayers.find(p => p.properties.includes(space.id));
      if (!owner) {
        // Unowned
        addNotification(player.id, {
          appId: 'assets',
          title: 'Real Estate Opportunity',
          message: `Buy ${space.name} for ₹${space.price}?`,
          type: 'payment',
          data: { amount: space.price, recipientId: 'bank', propertyId: space.id }
        });
      } else if (owner.id !== player.id && !propState?.isMortgaged) {
        // Owned by someone else and not mortgaged - calculate rent
        let rent = space.rent || 0;
        
        if (space.type === 'PROPERTY') {
          if (propState.buildings > 0) {
            rent = space.rentWithHouse?.[propState.buildings - 1] || rent;
          } else {
            // Check if owner has full set
            const colorGroup = BOARD_DATA.filter(s => s.color === space.color);
            const hasFullSet = colorGroup.every(s => owner.properties.includes(s.id));
            if (hasFullSet) rent *= 2;
          }
        } else if (space.type === 'RAILWAY') {
          const railwaysOwned = updatedPlayers.find(p => p.id === owner.id)?.properties.filter(id => 
            BOARD_DATA.find(s => s.id === id)?.type === 'RAILWAY'
          ).length || 1;
          rent = 25 * Math.pow(2, railwaysOwned - 1);
        } else if (space.type === 'UTILITY') {
          const utilitiesOwned = updatedPlayers.find(p => p.id === owner.id)?.properties.filter(id => 
            BOARD_DATA.find(s => s.id === id)?.type === 'UTILITY'
          ).length || 1;
          const multiplier = utilityMultiplier || (utilitiesOwned === 1 ? 4 : 10);
          rent = (roll[0] + roll[1]) * multiplier;
        }

        rent *= rentMultiplier;

        addNotification(player.id, {
          appId: 'tnpay',
          title: 'PAY RENT NOW!',
          message: `Rent for ${space.name} to ${owner.name}: ₹${rent}`,
          type: 'payment',
          data: { amount: rent, recipientId: owner.id }
        });
      }
    }

    setPlayers(updatedPlayers);
    setMessage(`${player.name} moved to ${space.name}.`);

    if (space.type === 'GO_TO_JAIL') {
      setTimeout(() => {
        setPlayers(prev => prev.map(p => p.id === player.id ? { ...p, position: 10, isJailed: true, jailTurns: 0 } : p));
        setMessage(`${player.name} was sent to Jail!`);
        setHasRolled(true);
      }, 1500);
    }
  };

  const handleDrawCard = (type: 'CHANCE' | 'COMMUNITY_CHEST') => {
    if (waitingForDraw !== type) return;

    const deck = type === 'CHANCE' ? chanceDeck : communityChestDeck;
    const card = deck[0];
    setDrawnCard({ card, type });
    setWaitingForDraw(null);

    // Rotate deck
    if (type === 'CHANCE') {
      setChanceDeck(prev => [...prev.slice(1), prev[0]]);
    } else {
      setCommunityChestDeck(prev => [...prev.slice(1), prev[0]]);
    }

    // Process card action
    const player = players[currentPlayerIndex];
    processCardAction(player, card, type);
  };

  const processCardAction = (player: Player, card: CardData, source: 'CHANCE' | 'COMMUNITY_CHEST') => {
    const action = card.action;

    if (action === 'MOVE_TO_GO') {
      handleMove( (40 - player.position) % 40, 1, undefined, player.lastRoll );
    } else if (action.startsWith('MOVE_TO(')) {
      const targetId = action.match(/\((.*?)\)/)?.[1];
      const targetIndex = BOARD_DATA.findIndex(s => s.id === targetId);
      if (targetIndex !== -1) {
        const dist = (targetIndex - player.position + 40) % 40;
        handleMove(dist, 1, undefined, player.lastRoll);
      }
    } else if (action === 'MOVE_TO_NEAREST_UTILITY') {
      const utilities = [12, 28]; // Indices of utilities
      const nearest = utilities.reduce((prev, curr) => {
        const distCurr = (curr - player.position + 40) % 40;
        const distPrev = (prev - player.position + 40) % 40;
        return distCurr < distPrev ? curr : prev;
      });
      handleMove((nearest - player.position + 40) % 40, 1, 10, player.lastRoll);
    } else if (action === 'MOVE_TO_NEAREST_RAILWAY') {
      const railways = [5, 15, 25, 35];
      const nearest = railways.reduce((prev, curr) => {
        const distCurr = (curr - player.position + 40) % 40;
        const distPrev = (prev - player.position + 40) % 40;
        return distCurr < distPrev ? curr : prev;
      });
      handleMove((nearest - player.position + 40) % 40, 2, undefined, player.lastRoll);
    } else if (action === 'GO_TO_JAIL') {
      setPlayers(prev => prev.map(p => p.id === player.id ? { ...p, position: 10, isJailed: true, jailTurns: 0 } : p));
      setMessage(`${player.name} was caught by police and sent to Jail!`);
    } else if (action.startsWith('COLLECT(')) {
      const amount = parseInt(action.match(/\((.*?)\)/)?.[1] || '0');
      handleUpdateMoney(player.id, amount, 'bank');
      addNotification(player.id, {
        appId: 'tnpay',
        title: 'Payment Received',
        message: `${card.text}: ₹${amount}`,
        type: 'info'
      });
    } else if (action.startsWith('PAY(')) {
      const amount = parseInt(action.match(/\((.*?)\)/)?.[1] || '0');
      addNotification(player.id, {
        appId: 'tnpay',
        title: 'Payment Request',
        message: `${card.text}: ₹${amount}`,
        type: 'payment',
        data: { amount: -amount, recipientId: 'bank' }
      });
    } else if (action === 'GET_OUT_OF_JAIL_FREE') {
      setPlayers(prev => prev.map(p => p.id === player.id ? { ...p, getOutOfJailFreeCards: [...p.getOutOfJailFreeCards, source] } : p));
      addNotification(player.id, {
        appId: 'jail',
        title: 'Anticipatory Bail',
        message: 'You received an Anticipatory Bail card!',
        type: 'info'
      });
    } else if (action.startsWith('MOVE_BACK(')) {
      const dist = parseInt(action.match(/\((.*?)\)/)?.[1] || '0');
      handleMove(-dist, 1, undefined, player.lastRoll);
    } else if (action.startsWith('PAY_PLAYERS(')) {
      const amount = parseInt(action.match(/\((.*?)\)/)?.[1] || '0');
      addNotification(player.id, {
        appId: 'tnpay',
        title: 'Payment to Players',
        message: `${card.text}: ₹${amount} to each`,
        type: 'payment',
        data: { amount: -amount, recipientId: 'all' }
      });
    } else if (action.startsWith('COLLECT_FROM_PLAYERS(')) {
      const amount = parseInt(action.match(/\((.*?)\)/)?.[1] || '0');
      players.forEach(p => {
        if (p.id !== player.id) {
          addNotification(p.id, {
            appId: 'tnpay',
            title: 'Payment to Player',
            message: `Pay ₹${amount} to ${player.name}`,
            type: 'payment',
            data: { amount: -amount, recipientId: player.id }
          });
        }
      });
    } else if (action.startsWith('REPAIRS(')) {
      const matches = action.match(/\((.*?)\)/)?.[1].split(',').map(s => parseInt(s.trim()));
      if (matches) {
        const [bhkPrice, villaPrice] = matches;
        let total = 0;
        player.properties.forEach(id => {
          const state = propertyStates[id];
          if (state && state.buildings > 0) {
            if (state.buildings === 5) {
              total += villaPrice + (4 * bhkPrice); // Villa means 4 BHKs + 1 Villa
            } else {
              total += state.buildings * bhkPrice;
            }
          }
        });
        
        if (total > 0) {
          addNotification(player.id, {
            appId: 'tnpay',
            title: 'Property Repairs',
            message: `Repair bill for your assets: ₹${total}`,
            type: 'payment',
            data: { amount: -total, recipientId: 'bank' }
          });
        }
      }
    }
  };

  const calculateNetWorth = (player: Player, pStates: Record<string, PropertyState>) => {
    let cash = player.money;
    let propertyValue = 0;
    let buildingValue = 0;

    player.properties.forEach(pid => {
      const prop = BOARD_DATA.find(s => s.id === pid);
      const state = pStates[pid];
      if (prop && state) {
        if (state.isMortgaged) {
          propertyValue += prop.mortgage || 0;
        } else {
          propertyValue += prop.price || 0;
          buildingValue += state.buildings * (prop.housePrice || 0);
        }
      }
    });

    return cash + propertyValue + buildingValue;
  };

  const handleUpdateMoney = (playerId: string, amount: number, recipientId: string, propertyId?: string): boolean => {
    const absAmount = Math.abs(amount);
    
    // 1. Calculate all changes locally
    let updatedPlayers = [...players];
    let updatedBankCash = bankCash;
    let updatedPropertyStates = { ...propertyStates };

    const pIdx = updatedPlayers.findIndex(p => p.id === playerId);
    if (pIdx === -1) return false;

    const player = updatedPlayers[pIdx];

    // Check if player has enough money for voluntary payments
    // If it's a property purchase (propertyId exists and recipient is bank), it's voluntary
    const isVoluntary = !!propertyId && recipientId === 'bank';
    if (isVoluntary && amount < 0 && player.money < absAmount) {
      return false;
    }

    // 2. Apply changes to local variables
    if (amount < 0) {
      if (recipientId === 'all') {
        const others = updatedPlayers.filter(p => !p.isBankrupt && p.id !== playerId);
        const totalToPay = absAmount * others.length;
        
        updatedPlayers[pIdx] = { ...updatedPlayers[pIdx], money: updatedPlayers[pIdx].money - totalToPay };
        others.forEach(o => {
          const oIdx = updatedPlayers.findIndex(p => p.id === o.id);
          if (oIdx !== -1) {
            updatedPlayers[oIdx] = { ...updatedPlayers[oIdx], money: updatedPlayers[oIdx].money + absAmount };
          }
        });
      } else {
        updatedPlayers[pIdx] = { ...updatedPlayers[pIdx], money: updatedPlayers[pIdx].money - absAmount };
        if (recipientId !== 'bank') {
          const rIdx = updatedPlayers.findIndex(p => p.id === recipientId);
          if (rIdx !== -1) {
            updatedPlayers[rIdx] = { ...updatedPlayers[rIdx], money: updatedPlayers[rIdx].money + absAmount };
            
            // Handle property transfer if propertyId is provided
            if (propertyId) {
              // Transfer from recipient (seller) to player (buyer)
              updatedPlayers[rIdx] = { 
                ...updatedPlayers[rIdx], 
                properties: updatedPlayers[rIdx].properties.filter(id => id !== propertyId) 
              };
              updatedPlayers[pIdx] = { 
                ...updatedPlayers[pIdx], 
                properties: Array.from(new Set([...updatedPlayers[pIdx].properties, propertyId]))
              };
              updatedPropertyStates[propertyId] = { ...updatedPropertyStates[propertyId], ownerId: playerId };
            }
          }
        } else {
          updatedBankCash += absAmount;
          if (propertyId) {
            if (!updatedPlayers[pIdx].properties.includes(propertyId)) {
              updatedPlayers[pIdx] = { 
                ...updatedPlayers[pIdx], 
                properties: Array.from(new Set([...updatedPlayers[pIdx].properties, propertyId]))
              };
              updatedPropertyStates[propertyId] = { ...updatedPropertyStates[propertyId], ownerId: playerId };
            }
          }
        }
      }
    } else {
      updatedPlayers[pIdx] = { ...updatedPlayers[pIdx], money: updatedPlayers[pIdx].money + amount };
      if (recipientId !== 'bank') {
        const rIdx = updatedPlayers.findIndex(p => p.id === recipientId);
        if (rIdx !== -1) {
          updatedPlayers[rIdx] = { ...updatedPlayers[rIdx], money: updatedPlayers[rIdx].money - amount };
        }
      } else {
        updatedBankCash -= amount;
      }
    }

    // 3. Apply all state changes
    setPlayers(updatedPlayers);
    setBankCash(updatedBankCash);
    setPropertyStates(updatedPropertyStates);

    // 4. Auto-bankrupt check: If money is < 0 and they have no properties to liquidate
    if (updatedPlayers[pIdx].money < 0 && updatedPlayers[pIdx].properties.length === 0) {
      setTimeout(() => {
        handleDeclareBankruptcyRequest(playerId, recipientId === 'all' ? 'bank' : recipientId);
      }, 1000);
    }

    return true;
  };

  const handleDeclareBankruptcyRequest = (playerId: string, surrenderToId: string) => {
    setPlayers(prev => prev.map(p => 
      p.id === playerId 
        ? { ...p, isDeclaredBankrupt: true, bankruptcyRecipientId: surrenderToId } 
        : p
    ));
    setMessage(`${players.find(p => p.id === playerId)?.name} has declared bankruptcy and is awaiting confirmation.`);
  };

  const handleDeclareBankruptcy = (playerId: string, surrenderToId?: string) => {
    // Close phone immediately if it's the active device
    if (activeDevice === playerId) {
      setActiveDevice(null);
    }

    setPlayers(currentPlayers => {
      const bankruptPlayer = currentPlayers.find(p => p.id === playerId);
      if (!bankruptPlayer || bankruptPlayer.isBankrupt) return currentPlayers;

      // Use provided surrenderToId or the one from the player state
      const finalSurrenderToId = surrenderToId || bankruptPlayer.bankruptcyRecipientId || 'bank';
      
      const cashSurrendered = Math.max(0, bankruptPlayer.money); // Don't surrender negative cash
      const propertiesToTransfer = [...bankruptPlayer.properties];
      const activePlayers = currentPlayers.filter(p => !p.isBankrupt);
      const activeCount = activePlayers.length;

      // Create copies for modification
      let nextPlayers = currentPlayers.map(p => ({ ...p }));
      let nextPropertyStates = { ...propertyStates };
      let nextNotifications = { ...notifications };
      let nextChanceDeck = [...chanceDeck];
      let nextCommunityChestDeck = [...communityChestDeck];
      let nextBankCash = bankCash;

      // 1. Process Transfers
      if (finalSurrenderToId === 'bank') {
        nextBankCash += cashSurrendered;
        propertiesToTransfer.forEach(pid => {
          nextPropertyStates[pid] = { ...nextPropertyStates[pid], ownerId: null, buildings: 0, isMortgaged: false };
        });
        // Return cards to deck
        bankruptPlayer.getOutOfJailFreeCards.forEach(source => {
          const card = (source === 'CHANCE' ? CHANCE_CARDS : COMMUNITY_CHEST_CARDS).find(c => c.action === 'GET_OUT_OF_JAIL_FREE');
          if (card) {
            if (source === 'CHANCE') nextChanceDeck.push(card);
            else nextCommunityChestDeck.push(card);
          }
        });
      } else {
        // Transfer to another player
        propertiesToTransfer.forEach(pid => {
          nextPropertyStates[pid] = { ...nextPropertyStates[pid], ownerId: finalSurrenderToId };
        });
      }

      // 2. Update Player Objects
      nextPlayers = nextPlayers.map(p => {
        if (p.id === playerId) {
          return { ...p, isBankrupt: true, isDeclaredBankrupt: false, money: 0, properties: [], getOutOfJailFreeCards: [], rank: activeCount };
        }
        if (p.id === finalSurrenderToId) {
          return { 
            ...p, 
            money: p.money + cashSurrendered, 
            properties: [...p.properties, ...propertiesToTransfer],
            getOutOfJailFreeCards: [...p.getOutOfJailFreeCards, ...(finalSurrenderToId !== 'bank' ? bankruptPlayer.getOutOfJailFreeCards : [])]
          };
        }
        return p;
      });

      // 3. Cleanup Notifications
      delete nextNotifications[playerId];

      // 4. Check Winner
      const stillActive = nextPlayers.filter(p => !p.isBankrupt);
      if (stillActive.length === 1) {
        setStatus('game_over');
        // Winner gets rank 1
        const winnerId = stillActive[0].id;
        nextPlayers = nextPlayers.map(p => p.id === winnerId ? { ...p, rank: 1 } : p);
      } else if (currentPlayers[currentPlayerIndex].id === playerId) {
        // 5. Advance Turn if the bankrupt player was the current player
        let nextIdx = (currentPlayerIndex + 1) % nextPlayers.length;
        while (nextPlayers[nextIdx].isBankrupt) {
          nextIdx = (nextIdx + 1) % nextPlayers.length;
        }
        setCurrentPlayerIndex(nextIdx);
        setHasRolled(false);
        setDoublesCount(0);
        setMessage(`${bankruptPlayer.name} has declared bankruptcy. Turn passed to ${nextPlayers[nextIdx].name}.`);
      } else {
        setMessage(`${bankruptPlayer.name} has declared bankruptcy.`);
      }

      // 6. Apply other state updates that are not 'players'
      setBankCash(nextBankCash);
      setPropertyStates(nextPropertyStates);
      setNotifications(nextNotifications);
      setChanceDeck(nextChanceDeck);
      setCommunityChestDeck(nextCommunityChestDeck);

      return nextPlayers;
    });
  };

  const handleTransferProperty = (propertyId: string, fromId: string, toId: string) => {
    const prop = BOARD_DATA.find(p => p.id === propertyId);
    if (!prop) return;

    setPropertyStates(ps => ({
      ...ps,
      [propertyId]: { 
        ...ps[propertyId], 
        ownerId: toId === 'bank' ? null : toId,
        buildings: toId === 'bank' ? 0 : ps[propertyId].buildings,
        isMortgaged: toId === 'bank' ? false : ps[propertyId].isMortgaged
      }
    }));

    setPlayers(prev => prev.map(p => {
      if (p.id === fromId) {
        return { ...p, properties: p.properties.filter(id => id !== propertyId) };
      }
      if (p.id === toId) {
        return { ...p, properties: [...p.properties, propertyId] };
      }
      return p;
    }));

    const recipient = players.find(p => p.id === toId);
    const recipientName = toId === 'bank' ? 'the Bank' : (recipient?.name || 'someone');

    addNotification(fromId, {
      appId: 'assets',
      title: 'Asset Transferred',
      message: `${prop.name} transferred to ${recipientName}.`,
      type: 'info'
    });
  };

  const calculateRankings = (currentPlayers: Player[]) => {
    return [...currentPlayers].sort((a, b) => {
      const getVal = (p: Player) => {
        let val = p.money;
        p.properties.forEach(pid => {
          const prop = BOARD_DATA.find(s => s.id === pid);
          const state = propertyStates[pid];
          if (prop && state) {
            if (state.isMortgaged) {
              val += prop.mortgage || 0;
            } else {
              val += prop.price || 0;
              val += state.buildings * (prop.housePrice || 0);
            }
          }
        });
        val += p.getOutOfJailFreeCards.length; // ₹1 for each bail card
        return val;
      };
      return getVal(b) - getVal(a);
    });
  };

  const handleSaveGame = () => {
    setShowStateDashboard(true);
  };

  const getNotificationPriorityColor = (notifs: GameNotification[]) => {
    if (notifs.length === 0) return null;
    if (notifs.some(n => n.type === 'payment' && n.appId === 'tnpay' && (n.data?.amount || 0) < 0)) return '#ef4444';
    if (notifs.some(n => n.appId === 'jail')) return '#000000';
    if (notifs.some(n => n.appId === 'assets' && n.type === 'payment')) return '#3b82f6';
    return '#22c55e';
  };

  const nextTurn = () => {
    const currentPlayer = players[currentPlayerIndex];
    const playerNotifs = notifications[currentPlayer.id] || [];
    const hasPendingPayments = playerNotifs.some(n => n.type === 'payment' && n.appId !== 'assets');
    
    if (hasPendingPayments) {
      alert("You have pending payments! Pay them or declare bankruptcy before ending your turn.");
      return;
    }

    setHasRolled(false);
    setDoublesCount(0);
    setCurrentPlayerIndex((prev) => {
      let next = (prev + 1) % players.length;
      while (players[next].isBankrupt) {
        next = (next + 1) % players.length;
      }
      return next;
    });
    setMessage(`Turn passed to the next player.`);
  };

  const handleAssetAction = (playerId: string, action: 'BUY_BUILDING' | 'SELL_BUILDING' | 'MORTGAGE' | 'UNMORTGAGE' | 'SELL_PROPERTY' | 'USE_BAIL_CARD' | 'PAY_JAIL_BAIL', propertyId: string, level?: number, recipientId: string = 'bank') => {
    const player = players.find(p => p.id === playerId);
    const prop = BOARD_DATA.find(p => p.id === propertyId);
    const state = propertyStates[propertyId];
    if (!player) return;

    if (action === 'USE_BAIL_CARD') {
      if (player.getOutOfJailFreeCards.length > 0 && player.isJailed) {
        const source = player.getOutOfJailFreeCards[0];
        setPlayers(prev => prev.map(p => p.id === playerId ? { 
          ...p, 
          isJailed: false, 
          jailTurns: 0, 
          getOutOfJailFreeCards: p.getOutOfJailFreeCards.slice(1) 
        } : p));
        
        // Return card to deck
        if (source === 'CHANCE') {
          setChanceDeck(prev => [...prev, CHANCE_CARDS.find(c => c.action === 'GET_OUT_OF_JAIL_FREE')!]);
        } else {
          setCommunityChestDeck(prev => [...prev, COMMUNITY_CHEST_CARDS.find(c => c.action === 'GET_OUT_OF_JAIL_FREE')!]);
        }
        setMessage(`${player.name} used a Bail card and is free!`);
      }
      return;
    }

    if (action === 'PAY_JAIL_BAIL') {
      if (player.money >= 200 && player.isJailed) {
        handleUpdateMoney(playerId, -200, 'bank');
        setPlayers(prev => prev.map(p => p.id === playerId ? { ...p, isJailed: false, jailTurns: 0 } : p));
        setMessage(`${player.name} paid ₹200 bail and is free!`);
      }
      return;
    }

    if (!prop || !state) return;

    if (action === 'BUY_BUILDING' && level !== undefined) {
      const cost = (level - state.buildings) * (prop.housePrice || 0);
      if (player.money >= cost) {
        handleUpdateMoney(playerId, -cost, 'bank');
        setPropertyStates(prev => ({
          ...prev,
          [propertyId]: { ...prev[propertyId], buildings: level }
        }));
      }
    } else if (action === 'SELL_BUILDING' && level !== undefined) {
      const gain = (state.buildings - level) * (prop.housePrice || 0);
      handleUpdateMoney(playerId, gain, 'bank');
      setPropertyStates(prev => ({
        ...prev,
        [propertyId]: { ...prev[propertyId], buildings: level }
      }));
    } else if (action === 'MORTGAGE') {
      const colorGroup = prop.color ? BOARD_DATA.filter(s => s.color === prop.color) : [prop];
      const hasBuildingsInGroup = colorGroup.some(s => propertyStates[s.id]?.buildings > 0);
      
      if (!hasBuildingsInGroup) {
        handleUpdateMoney(playerId, prop.mortgage || 0, 'bank');
        setPropertyStates(prev => ({
          ...prev,
          [propertyId]: { ...prev[propertyId], isMortgaged: true }
        }));
      }
    } else if (action === 'UNMORTGAGE') {
      if (player.money >= (prop.mortgage || 0)) {
        handleUpdateMoney(playerId, -(prop.mortgage || 0), 'bank');
        setPropertyStates(prev => ({
          ...prev,
          [propertyId]: { ...prev[propertyId], isMortgaged: false }
        }));
      }
    } else if (action === 'SELL_PROPERTY') {
      // Rule: can only sell if no buildings on the property AND no buildings on other properties of the same color OWNED by the player
      const colorGroup = prop.color ? BOARD_DATA.filter(s => s.color === prop.color) : [prop];
      const playerOwnedInGroup = colorGroup.filter(s => player.properties.includes(s.id));
      const hasBuildingsInGroup = playerOwnedInGroup.some(s => propertyStates[s.id]?.buildings > 0);
      
      if (state.buildings === 0 && !hasBuildingsInGroup) {
        if (recipientId === 'bank') {
          handleUpdateMoney(playerId, prop.price || 0, 'bank');
          setPlayers(prev => prev.map(p => p.id === playerId ? { ...p, properties: p.properties.filter(id => id !== propertyId) } : p));
          setPropertyStates(prev => ({
            ...prev,
            [propertyId]: { ...prev[propertyId], ownerId: null, isMortgaged: false, buildings: 0 }
          }));
          setMessage(`${player.name} sold ${prop.name} to the Bank.`);
        } else {
          // Selling to another player -> Send notification
          addNotification(recipientId, {
            appId: 'assets',
            title: 'Property Offer',
            message: `${player.name} wants to sell ${prop.name} to you for ₹${prop.price}.`,
            type: 'payment',
            data: { 
              amount: -(prop.price || 0), 
              recipientId: playerId, 
              propertyId: propertyId 
            }
          });
          setMessage(`Offer for ${prop.name} sent to ${players.find(p => p.id === recipientId)?.name}.`);
        }
      } else if (hasBuildingsInGroup) {
        alert("Sell all buildings in this color group before selling the property!");
      } else if (state.buildings > 0) {
        alert("Sell buildings on this property first!");
      }
    }
  };

  const resetGame = () => {
    setStatus('setup');
    setSetupStep(0);
    setPlayers([]);
    setCurrentPlayerIndex(0);
    setBankCash(20580);
    setNotifications({});
  };

  return (
    <MagnifierGlass active={magnifierActive}>
      <div className="w-full flex flex-col items-center gap-8 relative p-8">
      {/* Hamburger Menu Trigger */}
      {(status === 'deciding_order' || status === 'playing') && (
        <div className="fixed top-8 right-8 z-50">
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center shadow-xl hover:scale-110 transition-transform relative"
          >
            <Smartphone />
            {Object.values(notifications).flat().length > 0 && (
              <div 
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: getNotificationPriorityColor(Object.values(notifications).flat() as GameNotification[]) || 'transparent' }}
              />
            )}
          </button>
          
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                initial={{ opacity: 0, x: 20, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.9 }}
                className="absolute top-14 right-0 w-64 bg-white border-2 border-black shadow-2xl p-4 space-y-2"
              >
                <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-2">Connected Devices</h4>
                <button 
                  onClick={() => { setActiveDevice('bank'); setIsMenuOpen(false); }}
                  className="w-full flex items-center gap-3 p-2 hover:bg-black/5 transition-colors text-left border border-transparent hover:border-black/10"
                >
                  <div className="w-8 h-8 bg-black text-white rounded-lg flex items-center justify-center">
                    <Landmark size={16} />
                  </div>
                  <span className="text-sm font-bold">Central Bank Terminal</span>
                </button>
                <div className="h-px bg-black/10 my-2" />
                <button 
                  onClick={() => setMagnifierActive(!magnifierActive)}
                  className={`w-full flex items-center gap-3 p-2 transition-colors text-left border border-transparent hover:border-black/10 ${magnifierActive ? 'bg-indigo-50 text-indigo-600' : 'hover:bg-black/5'}`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${magnifierActive ? 'bg-indigo-600 text-white' : 'bg-black text-white'}`}>
                    <Search size={16} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold leading-none">Magnifier Glass</p>
                    <p className="text-[10px] opacity-40">{magnifierActive ? 'Active' : 'Disabled'}</p>
                  </div>
                </button>
                <div className="h-px bg-black/10 my-2" />
                {players.map(p => (
                  <button 
                    key={p.id}
                    onClick={() => { setActiveDevice(p.id); setIsMenuOpen(false); }}
                    className="w-full flex items-center gap-3 p-2 hover:bg-black/5 transition-colors text-left border border-transparent hover:border-black/10"
                  >
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-sm border border-black/10"
                      style={{ backgroundColor: p.token.color }}
                    >
                      {p.token.icon}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold leading-none">{p.name}'s Phone</p>
                      <p className="text-[10px] opacity-40">₹{p.money}</p>
                    </div>
                    {notifications[p.id]?.length > 0 && (
                      <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                    )}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {showStateDashboard && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowStateDashboard(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative"
              onClick={(e) => e.stopPropagation()}
            >
              <GameStateDashboard 
                players={players}
                currentPlayerIndex={currentPlayerIndex}
                hasRolled={hasRolled}
                doublesCount={doublesCount}
                bankCash={bankCash}
                propertyStates={propertyStates}
                notifications={notifications}
                chanceDeck={chanceDeck}
                communityChestDeck={communityChestDeck}
                waitingForDraw={waitingForDraw}
                onClose={() => setShowStateDashboard(false)}
              />
            </motion.div>
          </motion.div>
        )}

        {showRankingDashboard && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowRankingDashboard(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative"
              onClick={(e) => e.stopPropagation()}
            >
              <RankingDashboard 
                players={players}
                propertyStates={propertyStates}
                onClose={() => setShowRankingDashboard(false)}
                onConfirmBankruptcy={(pid) => handleDeclareBankruptcy(pid)}
              />
            </motion.div>
          </motion.div>
        )}

        {showCardListDashboard && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowCardListDashboard(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative"
              onClick={(e) => e.stopPropagation()}
            >
              <CardListDashboard 
                title={showCardListDashboard.title}
                cards={showCardListDashboard.cards}
                type={showCardListDashboard.type}
                onClose={() => setShowCardListDashboard(null)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Device Modal */}
      <AnimatePresence>
        {activeDevice && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative"
            >
              <button 
                onClick={() => setActiveDevice(null)}
                className="absolute -top-4 -right-4 w-10 h-10 bg-black text-white rounded-full flex items-center justify-center z-[110] shadow-xl hover:scale-110 transition-transform"
              >
                <RotateCcw size={20} className="rotate-45" />
              </button>
              
              {activeDevice === 'bank' ? (
                <div className="bg-white border-4 border-black p-8 shadow-2xl max-w-4xl max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center gap-4 mb-8 border-b-2 border-black pb-4">
                    <Landmark size={48} />
                    <div>
                      <h2 className="text-3xl font-serif italic">Central Bank Terminal</h2>
                      <p className="text-xs uppercase tracking-widest opacity-60">Authorized Access Only</p>
                    </div>
                  </div>
                  <Bank players={players} bankCash={bankCash} />
                </div>
              ) : (
                <Phone 
                  player={players.find(p => p.id === activeDevice)!} 
                  players={players}
                  notifications={notifications[activeDevice] || []}
                  propertyStates={propertyStates}
                  onUpdateMoney={(amt, rec, propId) => handleUpdateMoney(activeDevice, amt, rec, propId)}
                  onDeclareBankruptcy={(surrenderToId) => handleDeclareBankruptcyRequest(activeDevice, surrenderToId)}
                  onTransferProperty={(propId, toId) => handleTransferProperty(propId, activeDevice, toId)}
                  onClearNotification={(id) => clearNotification(activeDevice, id)}
                  onAssetAction={(action, propId, level, recipientId) => handleAssetAction(activeDevice, action, propId, level, recipientId)}
                />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Card Detail Modal */}
      <AnimatePresence>
        {selectedSquareId && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedSquareId(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedSquareId(null)}
                className="absolute -top-4 -right-4 w-10 h-10 bg-black text-white rounded-full flex items-center justify-center z-[130] shadow-xl hover:scale-110 transition-transform"
              >
                <RotateCcw size={20} className="rotate-45" />
              </button>
              
              {(() => {
                const space = BOARD_DATA.find(s => s.id === selectedSquareId);
                if (!space) return null;
                if (space.type === 'PROPERTY') return <PropertyCard property={space} />;
                if (space.type === 'RAILWAY') return <RailwayCard property={space} />;
                if (space.id === 'utility_1' || space.id === 'utility_2') return <UtilityCard property={space} />;
                return null;
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {drawnCard && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setDrawnCard(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setDrawnCard(null)}
                className="absolute -top-4 -right-4 w-10 h-10 bg-black text-white rounded-full flex items-center justify-center z-[150] shadow-xl hover:scale-110 transition-transform"
              >
                <RotateCcw size={20} className="rotate-45" />
              </button>
              
              <EventCard card={drawnCard.card} type={drawnCard.type} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {status === 'setup' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white border-2 border-black p-8 shadow-xl"
        >
          {setupStep === 0 ? (
            <div className="space-y-6 text-center">
              <UserPlus size={48} className="mx-auto opacity-20" />
              <h2 className="text-3xl font-serif italic">How many players?</h2>
              <div className="flex justify-center gap-4">
                {[2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    onClick={() => setPlayerCount(n)}
                    className={`w-12 h-12 border-2 border-black font-bold transition-colors ${playerCount === n ? 'bg-black text-white' : 'hover:bg-black/5'}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <button 
                onClick={handleStartSetup}
                className="w-full py-3 bg-black text-white font-bold uppercase tracking-widest hover:bg-black/80 transition-colors"
              >
                Next
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <h2 className="text-2xl font-serif italic text-center">Player Details</h2>
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {tempPlayers.map((tp, i) => (
                  <div key={i} className="p-4 border border-black/10 space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs opacity-40">#{i+1}</span>
                      <input 
                        type="text" 
                        value={tp.name}
                        onChange={(e) => {
                          const next = [...tempPlayers];
                          next[i].name = e.target.value;
                          setTempPlayers(next);
                        }}
                        className="flex-1 border-b border-black focus:outline-none font-serif italic"
                        placeholder="Name"
                      />
                      <input 
                        type="password" 
                        maxLength={4}
                        value={tp.pin}
                        onChange={(e) => {
                          const next = [...tempPlayers];
                          next[i].pin = e.target.value.replace(/\D/g, '');
                          setTempPlayers(next);
                        }}
                        className="w-16 border-b border-black focus:outline-none font-mono text-center tracking-widest"
                        placeholder="PIN"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {TOKENS.map((token, tIdx) => (
                        <button
                          key={tIdx}
                          onClick={() => {
                            const next = [...tempPlayers];
                            next[i].tokenIdx = tIdx;
                            setTempPlayers(next);
                          }}
                          className={`w-8 h-8 rounded-full border border-black flex items-center justify-center text-sm transition-all ${tp.tokenIdx === tIdx ? 'scale-125 shadow-md ring-2 ring-black' : 'opacity-40 grayscale hover:grayscale-0'}`}
                          style={{ backgroundColor: token.color }}
                          title={token.name}
                        >
                          {token.icon}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <button 
                onClick={handleCompleteSetup}
                className="w-full py-3 bg-black text-white font-bold uppercase tracking-widest hover:bg-black/80 transition-colors"
              >
                Start Game
              </button>
            </div>
          )}
        </motion.div>
      )}

      {(status === 'deciding_order' || status === 'playing') && (
        <div className="w-full grid grid-cols-1 xl:grid-cols-[1fr_auto] gap-8 items-start">
          <div className="flex flex-col items-center gap-6">
            <Board 
              players={players.filter(p => !p.isBankrupt)} 
              propertyStates={propertyStates}
              onSquareClick={(id) => setSelectedSquareId(id)} 
              waitingForDraw={waitingForDraw}
              onDrawCard={handleDrawCard}
              onShowState={() => setShowStateDashboard(true)}
              onShowRanking={() => setShowRankingDashboard(true)}
              onShowCardList={(type) => {
                const title = type === 'CHANCE' ? 'Nalla Naal Cards' : 'Anjara Petti Cards';
                const cards = type === 'CHANCE' ? CHANCE_CARDS : COMMUNITY_CHEST_CARDS;
                setShowCardListDashboard({ title, cards, type });
              }}
            />
            
            <div className="w-full max-w-md bg-white border-2 border-black p-6 shadow-lg flex flex-col items-center gap-4">
              <div className="text-center w-full">
                <p className="text-xs uppercase tracking-widest opacity-40 font-bold mb-2">Current Player</p>
                <div className="flex justify-center gap-4 mb-4">
                  {players.map((p, i) => (
                    <div
                      key={p.id}
                      className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center text-2xl transition-all ${
                        i === currentPlayerIndex 
                          ? 'border-black scale-110 shadow-lg ring-4 ring-black/5' 
                          : 'border-black/10 opacity-40 grayscale'
                      } ${p.isBankrupt ? 'hidden' : ''}`}
                      style={{ backgroundColor: p.token.color }}
                      title={p.name}
                    >
                      {p.token.icon}
                    </div>
                  ))}
                </div>
                <p className="font-serif italic text-2xl font-black mb-1">{players[currentPlayerIndex]?.name}</p>
                <p className="font-serif italic text-sm opacity-60">{message}</p>
              </div>

              <div className="flex gap-4 items-center">
                {diceMode === 'manual' && !hasRolled ? (
                  <div className="flex items-center gap-4">
                    <div className="flex gap-2">
                      <input 
                        type="number" 
                        min="1" 
                        max="6" 
                        value={manualDiceValues[0]}
                        onChange={(e) => setManualDiceValues([Math.min(6, Math.max(1, parseInt(e.target.value) || 1)), manualDiceValues[1]])}
                        className="w-16 h-16 text-3xl font-black text-center border-2 border-black rounded-lg focus:outline-none focus:ring-4 focus:ring-black/5"
                      />
                      <input 
                        type="number" 
                        min="1" 
                        max="6" 
                        value={manualDiceValues[1]}
                        onChange={(e) => setManualDiceValues([manualDiceValues[0], Math.min(6, Math.max(1, parseInt(e.target.value) || 1))])}
                        className="w-16 h-16 text-3xl font-black text-center border-2 border-black rounded-lg focus:outline-none focus:ring-4 focus:ring-black/5"
                      />
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-widest opacity-40 leading-tight">Enter<br/>Dice</div>
                  </div>
                ) : (
                  <AnimatePresence mode="wait">
                    {dice.map((d, i) => (
                      <motion.div
                        key={`${i}-${d}-${isRolling}`}
                        initial={{ rotate: -20, scale: 0.8, opacity: 0 }}
                        animate={{ rotate: isRolling ? [0, 90, 180, 270, 360] : 0, scale: 1, opacity: 1 }}
                        className="w-16 h-16 bg-white border-2 border-black rounded-lg flex items-center justify-center text-3xl font-bold shadow-md"
                      >
                        {d}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>

              <div className="flex flex-col gap-4 w-full">
                <div className="flex items-center justify-between px-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">Dice Mode</span>
                  <div className="flex bg-slate-100 p-1 rounded-lg border border-black/5">
                    <button 
                      onClick={() => setDiceMode('auto')}
                      className={`px-3 py-1 rounded-md text-[8px] font-bold uppercase transition-all ${diceMode === 'auto' ? 'bg-black text-white shadow-sm' : 'hover:bg-black/5'}`}
                    >
                      Auto
                    </button>
                    <button 
                      onClick={() => setDiceMode('manual')}
                      className={`px-3 py-1 rounded-md text-[8px] font-bold uppercase transition-all ${diceMode === 'manual' ? 'bg-black text-white shadow-sm' : 'hover:bg-black/5'}`}
                    >
                      Manual
                    </button>
                  </div>
                </div>

                {!hasRolled ? (
                  <button 
                    disabled={isRolling || waitingForDraw !== null}
                    onClick={rollDice}
                    className="flex-1 py-4 bg-black text-white font-black text-xl uppercase tracking-[0.2em] hover:bg-black/80 disabled:opacity-50 transition-all flex items-center justify-center gap-3"
                  >
                    <Dices />
                    Uruttu!
                  </button>
                ) : (
                  <button 
                    disabled={waitingForDraw !== null}
                    onClick={nextTurn}
                    className="flex-1 py-4 bg-emerald-600 text-white font-black text-xl uppercase tracking-[0.2em] hover:bg-emerald-700 disabled:opacity-50 transition-all flex items-center justify-center gap-3"
                  >
                    <ArrowRight />
                    Next Turn
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6 w-full lg:w-[300px]">
            <div className="bg-white border-2 border-black p-6 shadow-lg">
              <h3 className="font-serif italic text-xl border-b border-black pb-2 mb-4 flex items-center gap-2">
                <User size={20} />
                Players
              </h3>
              <div className="space-y-3">
                {players.map((p, i) => (
                  <div 
                    key={p.id} 
                    className={`p-3 border transition-all flex items-center justify-between ${i === currentPlayerIndex ? 'border-black bg-black/5 scale-105 shadow-md' : 'border-black/10 opacity-60'} ${p.isBankrupt ? 'grayscale opacity-30' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-full border border-black flex items-center justify-center text-sm"
                        style={{ backgroundColor: p.token.color }}
                      >
                        {p.token.icon}
                      </div>
                      <div>
                        <p className="font-bold text-sm leading-none">{p.name}</p>
                        <p className="text-[10px] uppercase tracking-widest opacity-60">₹{p.money}</p>
                      </div>
                    </div>
                    {status === 'deciding_order' && p.orderRoll && (
                      <span className="font-mono font-bold text-lg">{p.orderRoll}</span>
                    )}
                    {p.rank && (
                      <span className="font-black text-xs opacity-40">#{p.rank}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {status === 'game_over' && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white border-4 border-black p-8 shadow-2xl text-center space-y-6"
        >
          <h2 className="text-4xl font-serif italic font-black">Game Over!</h2>
          <div className="h-px w-full bg-black opacity-10" />
          
          <div className="space-y-3">
            {[...players].sort((a, b) => (a.rank || 99) - (b.rank || 99)).map((p, i) => (
              <div key={p.id} className={`flex items-center justify-between p-4 rounded-2xl border-2 ${p.rank === 1 ? 'bg-yellow-50 border-yellow-400' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-black opacity-20">#{p.rank}</span>
                  <div className="w-8 h-8 rounded-full border border-black flex items-center justify-center" style={{ backgroundColor: p.token.color }}>
                    {p.token.icon}
                  </div>
                  <span className="font-bold">{p.name}</span>
                </div>
                <div className="text-right">
                  <p className="font-mono font-bold">₹{p.money}</p>
                  {p.isBankrupt && <p className="text-[8px] text-red-600 font-bold uppercase">Bankrupt</p>}
                </div>
              </div>
            ))}
          </div>

          <button 
            onClick={onReset || resetGame}
            className="w-full py-4 bg-black text-white font-bold uppercase tracking-widest hover:bg-black/80 transition-colors rounded-full"
          >
            New Game
          </button>
        </motion.div>
      )}
      </div>
    </MagnifierGlass>
  );
};

export default GameManager;
