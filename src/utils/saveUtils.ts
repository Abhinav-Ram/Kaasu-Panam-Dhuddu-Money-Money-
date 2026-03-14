import { Player, SaveData, PropertyState } from '../types';
import { BOARD_DATA, CHANCE_CARDS, COMMUNITY_CHEST_CARDS } from '../data/monopolyData';
import { TOKENS } from '../components/Tokens';

export const convertToExportData = (saveData: SaveData) => {
  return {
    session: {
      turn: saveData.players[saveData.currentPlayerIndex]?.name || 'Unknown',
      bank_cash: saveData.bankCash,
      active: saveData.players.filter(p => !p.isBankrupt).length,
      hasRolled: saveData.hasRolled,
      doublesCount: saveData.doublesCount,
      status: saveData.status,
      currentPlayerIndex: saveData.currentPlayerIndex,
      waitingForDraw: saveData.waitingForDraw
    },
    players: saveData.players.reduce((acc, p) => {
      const assets: Record<string, string> = {};
      p.properties.forEach(pid => {
        const prop = BOARD_DATA.find(s => s.id === pid);
        const state = saveData.propertyStates[pid];
        if (prop) {
          const buildingType = state?.buildings === 5 ? 'Villa' : `${state?.buildings || 0}BHK`;
          assets[prop.name] = state?.isMortgaged ? `${buildingType} (Mortgaged)` : buildingType;
        }
      });

      acc[p.name] = {
        pos: p.position,
        bal: p.money,
        status: p.status || 'ACTIVE',
        jail: p.isJailed ? p.jailTurns || 1 : 0,
        bail_cards: p.getOutOfJailFreeCards.length,
        assets,
        id: p.id,
        token: p.token,
        properties: p.properties,
        getOutOfJailFreeCards: p.getOutOfJailFreeCards,
        isJailed: p.isJailed,
        jailTurns: p.jailTurns,
        isBankrupt: p.isBankrupt,
        isDeclaredBankrupt: p.isDeclaredBankrupt,
        rank: p.rank
      };
      return acc;
    }, {} as Record<string, any>),
    // Include the rest of the state for full recovery
    notifications: saveData.notifications,
    chanceDeck: saveData.chanceDeck,
    communityChestDeck: saveData.communityChestDeck,
    propertyStates: saveData.propertyStates,
    timestamp: saveData.timestamp
  };
};

export const convertExportToSaveData = (data: any): SaveData => {
  if (!data.session || !data.players) throw new Error('Invalid format');

  const playerNames = Object.keys(data.players);
  const propertyStates: Record<string, PropertyState> = {};
  
  // Initialize all properties as unowned
  BOARD_DATA.forEach(space => {
    if (space.type === 'PROPERTY' || space.type === 'RAILWAY' || space.type === 'UTILITY') {
      propertyStates[space.id] = {
        id: space.id,
        ownerId: null,
        buildings: 0,
        isMortgaged: false
      };
    }
  });

  const players: Player[] = playerNames.map((name, i) => {
    const pData = data.players[name];
    const properties: string[] = [];
    const playerId = `p${i + 1}`;

    Object.keys(pData.assets).forEach(propName => {
      const prop = BOARD_DATA.find(s => s.name === propName);
      if (prop) {
        properties.push(prop.id);
        const assetStr = pData.assets[propName];
        const isMortgaged = assetStr.includes('(Mortgaged)');
        const buildingMatch = assetStr.match(/(\d)BHK|Villa/);
        
        propertyStates[prop.id] = {
          id: prop.id,
          ownerId: playerId,
          isMortgaged: isMortgaged,
          buildings: buildingMatch ? (buildingMatch[0] === 'Villa' ? 5 : parseInt(buildingMatch[1])) : 0
        };
      }
    });

    return {
      id: pData.id || playerId,
      name: name,
      pin: pData.pin || '1234',
      token: pData.token || TOKENS[i % TOKENS.length],
      position: pData.pos || 0,
      money: pData.bal || 1500,
      properties: pData.properties || properties,
      getOutOfJailFreeCards: pData.getOutOfJailFreeCards || Array(pData.bail_cards || 0).fill('CHANCE'),
      isJailed: pData.isJailed !== undefined ? pData.isJailed : (pData.jail || 0) > 0,
      jailTurns: pData.jailTurns !== undefined ? pData.jailTurns : (pData.jail || 0),
      isBankrupt: pData.isBankrupt || false,
      isDeclaredBankrupt: pData.isDeclaredBankrupt || false,
      rank: pData.rank
    };
  });

  const turnIdx = playerNames.indexOf(data.session.turn);

  return {
    players,
    status: data.session.status || 'playing',
    currentPlayerIndex: data.session.currentPlayerIndex !== undefined ? data.session.currentPlayerIndex : (turnIdx !== -1 ? turnIdx : 0),
    hasRolled: data.session.hasRolled || false,
    doublesCount: data.session.doublesCount || 0,
    bankCash: data.session.bank_cash,
    propertyStates: data.propertyStates || propertyStates,
    notifications: data.notifications || {},
    chanceDeck: data.chanceDeck || CHANCE_CARDS,
    communityChestDeck: data.communityChestDeck || COMMUNITY_CHEST_CARDS,
    waitingForDraw: data.session.waitingForDraw || null,
    timestamp: data.timestamp || Date.now()
  };
};
