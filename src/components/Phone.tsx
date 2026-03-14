import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Player, GameNotification, PropertyState } from '../types';
import { BOARD_DATA } from '../data/monopolyData';
import { 
  Smartphone, 
  Home, 
  ArrowLeft, 
  Wallet, 
  Building2, 
  ShieldAlert, 
  Info,
  ArrowUpRight,
  ArrowDownLeft,
  History,
  Users,
  Bell,
  CheckCircle2,
  Lock,
  Unlock,
  Trash2,
  Plus,
  Landmark
} from 'lucide-react';

interface PhoneProps {
  player: Player;
  players: Player[];
  notifications: GameNotification[];
  propertyStates: Record<string, PropertyState>;
  onUpdateMoney: (amount: number, recipientId: string, propertyId?: string) => boolean;
  onDeclareBankruptcy: (surrenderToId: string) => void;
  onTransferProperty: (propertyId: string, toId: string) => void;
  onClearNotification: (id: string) => void;
  onAssetAction: (action: 'BUY_BUILDING' | 'SELL_BUILDING' | 'MORTGAGE' | 'UNMORTGAGE' | 'SELL_PROPERTY' | 'USE_BAIL_CARD' | 'PAY_JAIL_BAIL', propertyId: string, level?: number, recipientId?: string) => void;
}

type AppId = 'home' | 'tnpay' | 'assets' | 'jail' | 'about' | 'contacts' | 'bankruptcy';

export const Phone = ({ player, players, notifications, propertyStates, onUpdateMoney, onDeclareBankruptcy, onTransferProperty, onClearNotification, onAssetAction }: PhoneProps) => {
  const [activeApp, setActiveApp] = useState<AppId>('home');
  const [amountInput, setAmountInput] = useState('');
  const [recipientId, setRecipientId] = useState('bank');
  const [transferRecipientId, setTransferRecipientId] = useState('bank');
  const [showTransferSelect, setShowTransferSelect] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [showPinEntry, setShowPinEntry] = useState(false);
  const [pinError, setPinError] = useState(false);
  const [tnpayError, setTnpayError] = useState<string | null>(null);
  const [pendingTransaction, setPendingTransaction] = useState<{ amount: number, recipientId: string, propertyId?: string } | null>(null);
  const [pendingAssetAction, setPendingAssetAction] = useState<{ 
    action: 'BUY_BUILDING' | 'SELL_BUILDING' | 'MORTGAGE' | 'UNMORTGAGE' | 'SELL_PROPERTY' | 'USE_BAIL_CARD' | 'PAY_JAIL_BAIL', 
    propertyId: string, 
    level?: number,
    recipientId?: string
  } | null>(null);
  const [pendingProperty, setPendingProperty] = useState<string | null>(null);
  const [pendingBankruptcy, setPendingBankruptcy] = useState<{ recipientId: string } | null>(null);
  const [activeNotificationId, setActiveNotificationId] = useState<string | null>(null);
  const [isLockedTransaction, setIsLockedTransaction] = useState(false);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);

  const hasMandatoryPayment = notifications.some(n => n.type === 'payment' && n.appId !== 'assets');

  const currentSpace = BOARD_DATA[player.position];
  const isOnUnownedProperty = (currentSpace.type === 'PROPERTY' || currentSpace.type === 'RAILWAY' || currentSpace.type === 'UTILITY') && 
                               !players.some(p => p.properties.includes(currentSpace.id));
  
  const pendingPropId = pendingProperty || (isOnUnownedProperty ? currentSpace.id : null);
  const pendingPropData = pendingPropId ? BOARD_DATA.find(p => p.id === pendingPropId) : null;

  const getNotificationPriorityColor = (notifs: GameNotification[]) => {
    if (notifs.length === 0) return null;
    
    // RED: Mandatory payments (Rent, Taxes, Fines)
    if (notifs.some(n => n.type === 'payment' && n.appId === 'tnpay' && (n.data?.amount || 0) < 0)) return '#ef4444';
    
    // BLACK: Jail related
    if (notifs.some(n => n.appId === 'jail')) return '#000000';
    
    // BLUE: Buying requests (Landed on property, someone selling)
    if (notifs.some(n => n.appId === 'assets' && n.type === 'payment')) return '#3b82f6';
    
    // GREEN: Info, money received, etc.
    return '#22c55e';
  };

  const playerProperties = BOARD_DATA.filter(p => player.properties.includes(p.id));
  const otherPlayers = players.filter(p => p.id !== player.id);

  // Handle notification clicks
  const handleNotificationClick = (notif: GameNotification) => {
    if (notif.type !== 'payment') {
      onClearNotification(notif.id);
      setIsLockedTransaction(false);
    } else {
      setActiveNotificationId(notif.id);
      setIsLockedTransaction(true);
    }

    if (notif.appId === 'tnpay' && notif.data?.amount) {
      setAmountInput(Math.abs(notif.data.amount).toString());
      setRecipientId(notif.data.recipientId || 'bank');
      setActiveApp('tnpay');
    } else if (notif.appId === 'assets' && notif.data?.propertyId) {
      setPendingProperty(notif.data.propertyId);
      setAmountInput(Math.abs(notif.data.amount || 0).toString());
      setRecipientId(notif.data.recipientId || 'bank');
      // Don't automatically switch to assets if it's just a property offer, 
      // let them open it from notification center if they want.
      // But if they clicked the notification, they probably want to see it.
      setActiveApp('assets');
    } else if (notif.appId === 'bankruptcy') {
      setRecipientId(notif.data?.recipientId || 'bank');
      setActiveApp('bankruptcy');
    } else {
      setActiveApp(notif.appId);
    }
  };

  const handleAcceptNotification = (notif: GameNotification) => {
    if (notif.type === 'payment') {
      if (notif.appId === 'assets' && notif.data?.propertyId) {
        setPendingTransaction({ 
          amount: -(notif.data.amount || 0), 
          recipientId: notif.data.recipientId || 'bank',
          propertyId: notif.data.propertyId
        });
        setActiveNotificationId(notif.id);
        setShowPinEntry(true);
      } else if (notif.appId === 'tnpay' && notif.data?.amount) {
        setPendingTransaction({ 
          amount: -(Math.abs(notif.data.amount)), 
          recipientId: notif.data.recipientId || 'bank'
        });
        setActiveNotificationId(notif.id);
        setShowPinEntry(true);
      } else if (notif.appId === 'bankruptcy') {
        setPendingBankruptcy({ recipientId: notif.data?.recipientId || 'bank' });
        setActiveNotificationId(notif.id);
        setShowPinEntry(true);
      }
    } else {
      handleNotificationClick(notif);
    }
    setShowNotificationCenter(false);
  };

  const handleTransaction = () => {
    const amount = Number(amountInput);
    if (isNaN(amount) || amount <= 0) return;

    // Check funds before showing PIN entry
    if (player.money < amount) {
      setTnpayError(`Insufficient funds! You need ₹${amount} but only have ₹${player.money}.`);
      setTimeout(() => setTnpayError(null), 8000);
      return;
    }

    setTnpayError(null);
    setPendingTransaction({ amount: -amount, recipientId });
    setPendingBankruptcy(null);
    setShowPinEntry(true);
  };

  const handleBankruptcyRequest = () => {
    setPendingBankruptcy({ recipientId });
    setPendingTransaction(null);
    setShowPinEntry(true);
  };

  const confirmTransaction = () => {
    if (pinInput === player.pin) {
      if (pendingTransaction) {
        const success = onUpdateMoney(pendingTransaction.amount, pendingTransaction.recipientId, pendingTransaction.propertyId);
        if (success) {
          // Clear active notification if it exists
          if (activeNotificationId) {
            onClearNotification(activeNotificationId);
            setActiveNotificationId(null);
          }
          // Also clear any notification for this specific property if we bought it
          if (pendingTransaction.propertyId) {
            const propNotif = notifications.find(n => n.data?.propertyId === pendingTransaction.propertyId);
            if (propNotif) {
              onClearNotification(propNotif.id);
            }
          }
          setIsLockedTransaction(false);
          setPendingTransaction(null);
          setPinInput('');
          setShowPinEntry(false);
          setAmountInput('');
          setPinError(false);
        } else {
          setPinError(true);
          setPinInput('');
          setTnpayError("Transaction Failed: Insufficient liquid cash! Liquidate assets first.");
          setTimeout(() => {
            setPinError(false);
            setTnpayError(null);
          }, 3000);
        }
      } else if (pendingAssetAction) {
        onAssetAction(pendingAssetAction.action, pendingAssetAction.propertyId, pendingAssetAction.level, pendingAssetAction.recipientId);
        setPendingAssetAction(null);
        setPinInput('');
        setShowPinEntry(false);
        setPinError(false);
        setSelectedAssetId(null);
      } else if (pendingBankruptcy) {
        onDeclareBankruptcy(pendingBankruptcy.recipientId);
        if (activeNotificationId) {
          onClearNotification(activeNotificationId);
          setActiveNotificationId(null);
        }
        setIsLockedTransaction(false);
        setPendingBankruptcy(null);
        setPinInput('');
        setShowPinEntry(false);
        setPinError(false);
        // User said: "Once that happens, it just comes back to the bankruptcy app."
        // setActiveApp('bankruptcy') is already true
      }
    } else {
      setPinError(true);
      setPinInput('');
      setTimeout(() => setPinError(false), 2000);
    }
  };

  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [showSellSelect, setShowSellSelect] = useState(false);

  const renderApp = () => {
    if (showPinEntry) {
      return (
        <div className="flex flex-col h-full bg-slate-900 p-8 text-white items-center justify-center">
          <ShieldAlert size={48} className={`${pinError ? 'text-red-500 animate-bounce' : 'text-emerald-500'} mb-6`} />
          <h2 className="text-xl font-bold mb-2">{pinError ? 'Incorrect PIN!' : 'Enter Secure PIN'}</h2>
          <p className="text-xs opacity-60 mb-8 text-center">
            {pendingTransaction ? (
              <>
                Confirm transaction of ₹{Math.abs(pendingTransaction.amount)} 
                {recipientId === 'all' ? ` each (Total: ₹${Math.abs(pendingTransaction.amount) * otherPlayers.length})` : ''} 
                to {recipientId === 'bank' ? 'Bank' : recipientId === 'all' ? 'All Contacts' : players.find(p => p.id === recipientId)?.name}
              </>
            ) : pendingAssetAction ? (
              <>
                Authorize {pendingAssetAction.action.replace('_', ' ')}: {BOARD_DATA.find(p => p.id === pendingAssetAction.propertyId)?.name} 
                {pendingAssetAction.recipientId ? ` to ${pendingAssetAction.recipientId === 'bank' ? 'Bank' : players.find(p => p.id === pendingAssetAction.recipientId)?.name}` : ''}
              </>
            ) : (
              <>
                Confirm Bankruptcy Declaration. Surrender assets to {recipientId === 'bank' ? 'Bank' : players.find(p => p.id === recipientId)?.name}.
              </>
            )}
          </p>
          <input 
            type="password" 
            maxLength={4}
            value={pinInput}
            onChange={(e) => {
              setPinInput(e.target.value.replace(/\D/g, ''));
              setPinError(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') confirmTransaction();
            }}
            className={`w-32 bg-white/10 border-b-2 ${pinError ? 'border-red-500' : 'border-emerald-500'} text-center text-3xl font-mono tracking-[0.5em] focus:outline-none mb-8 transition-colors`}
            autoFocus
          />
          <div className="grid grid-cols-2 gap-4 w-full">
            <button 
              onClick={() => setShowPinEntry(false)}
              className="py-3 rounded-xl bg-white/10 font-bold hover:bg-white/20"
            >
              Cancel
            </button>
            <button 
              onClick={confirmTransaction}
              className="py-3 rounded-xl bg-emerald-600 font-bold hover:bg-emerald-700"
            >
              Confirm
            </button>
          </div>
        </div>
      );
    }

    switch (activeApp) {
      case 'tnpay':
        return (
          <div className="flex flex-col h-full bg-emerald-50 p-4 overflow-y-auto">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Wallet size={20} />
              </div>
              <div>
                <h2 className="font-bold text-emerald-900">TNPay</h2>
                <p className="text-[10px] text-emerald-600 uppercase font-bold tracking-widest">Digital India</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm border border-emerald-100 mb-6">
              <p className="text-xs text-emerald-600 font-bold uppercase tracking-wider mb-1">Balance</p>
              <p className="text-3xl font-mono font-bold text-emerald-900">₹{player.money}</p>
            </div>

            <div className="space-y-4">
              {tnpayError && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl space-y-2">
                  <p className="text-[10px] font-bold leading-tight animate-pulse">⚠️ {tnpayError}</p>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setActiveApp('assets')}
                      className="flex-1 py-1 bg-white border border-red-200 rounded-lg text-[8px] font-black uppercase"
                    >
                      Liquidate Assets
                    </button>
                    <button 
                      onClick={() => setActiveApp('bankruptcy')}
                      className="flex-1 py-1 bg-red-600 text-white rounded-lg text-[8px] font-black uppercase"
                    >
                      Bankrupt
                    </button>
                  </div>
                </div>
              )}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-emerald-700 uppercase ml-2">Recipient</label>
                <select 
                  value={recipientId}
                  disabled={isLockedTransaction}
                  onChange={(e) => setRecipientId(e.target.value)}
                  className="w-full bg-white border border-emerald-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-sm disabled:opacity-50"
                >
                  <option value="bank">🏦 Tamil Nadu State Bank</option>
                  <option value="all">👥 All Contacts</option>
                  {otherPlayers.map(p => (
                    <option key={p.id} value={p.id}>{p.token.icon} {p.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-emerald-700 uppercase ml-2">Amount</label>
                <input 
                  type="number" 
                  value={amountInput}
                  disabled={isLockedTransaction}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full bg-white border border-emerald-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono disabled:opacity-50"
                />
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  disabled={player.isBankrupt}
                  onClick={handleTransaction}
                  className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-md hover:bg-emerald-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ArrowUpRight size={18} />
                  Pay Now
                </button>
              </div>
            </div>
          </div>
        );
      case 'contacts':
        return (
          <div className="flex flex-col h-full bg-slate-50 p-4 overflow-y-auto">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Users size={20} />
              </div>
              <div>
                <h2 className="font-bold text-blue-900">Contacts</h2>
                <p className="text-[10px] text-blue-600 uppercase font-bold tracking-widest">Players</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm flex items-center gap-3">
                <div className="w-10 h-10 bg-black text-white rounded-full flex items-center justify-center text-xl">🏦</div>
                <div className="flex-1">
                  <p className="text-sm font-bold">TN State Bank</p>
                  <p className="text-[10px] opacity-50 uppercase">Central Banking</p>
                </div>
                <button 
                  onClick={() => { setRecipientId('bank'); setActiveApp('tnpay'); }}
                  className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"
                >
                  <Wallet size={16} />
                </button>
              </div>
              {otherPlayers.map(p => (
                <div key={p.id} className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border border-black flex items-center justify-center text-xl" style={{ backgroundColor: p.token.color }}>
                    {p.token.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold">{p.name}</p>
                    <p className="text-[10px] opacity-50 uppercase">Player</p>
                  </div>
                  <button 
                    onClick={() => { setRecipientId(p.id); setActiveApp('tnpay'); }}
                    className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"
                  >
                    <Wallet size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      case 'assets':
        const selectedAsset = selectedAssetId ? BOARD_DATA.find(p => p.id === selectedAssetId) : null;
        const selectedAssetState = selectedAssetId ? propertyStates[selectedAssetId] : null;

        if (selectedAsset && selectedAssetState) {
          const colorGroup = selectedAsset.color ? BOARD_DATA.filter(s => s.color === selectedAsset.color) : [selectedAsset];
          const hasFullSet = selectedAsset.color ? colorGroup.every(s => player.properties.includes(s.id)) : false;
          const groupHasBuildings = colorGroup.some(s => propertyStates[s.id]?.buildings > 0);
          
          return (
            <div className="flex flex-col h-full bg-slate-50 p-4 overflow-y-auto">
              <div className="flex items-center gap-2 mb-6">
                <button onClick={() => setSelectedAssetId(null)} className="p-2 hover:bg-black/5 rounded-full">
                  <ArrowLeft size={20} />
                </button>
                <h2 className="font-bold text-indigo-900">Asset Details</h2>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-indigo-100 mb-6">
                <div className="w-full h-4 rounded-t-xl mb-4" style={{ backgroundColor: selectedAsset.color || '#000' }} />
                <h3 className="text-2xl font-serif italic font-bold text-center mb-1">{selectedAsset.name}</h3>
                <p className="text-[10px] opacity-40 uppercase tracking-[0.2em] text-center mb-6">{selectedAsset.type}</p>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-slate-50 p-3 rounded-xl">
                    <p className="text-[10px] opacity-40 uppercase font-bold">Status</p>
                    <p className="text-sm font-bold">{selectedAssetState.isMortgaged ? 'Mortgaged' : 'Active'}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl">
                    <p className="text-[10px] opacity-40 uppercase font-bold">Buildings</p>
                    <p className="text-sm font-bold">
                      {selectedAssetState.buildings === 5 ? 'Villa' : 
                       selectedAssetState.buildings > 0 ? `${selectedAssetState.buildings} BHK` : 'None'}
                    </p>
                  </div>
                </div>

                {selectedAsset.type === 'PROPERTY' && !selectedAssetState.isMortgaged && (
                  <div className="space-y-4 mb-6">
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Building Options</p>
                    {!hasFullSet && (
                      <p className="text-[10px] text-red-500 italic">Collect all properties of this color to build.</p>
                    )}
                    <div className="grid grid-cols-1 gap-2">
                      {[1, 2, 3, 4, 5].map(level => {
                        const isCurrent = selectedAssetState.buildings === level;
                        const isHigher = level > selectedAssetState.buildings;
                        const cost = (level - selectedAssetState.buildings) * (selectedAsset.housePrice || 0);
                        const gain = (selectedAssetState.buildings - level) * (selectedAsset.housePrice || 0);

                        return (
                          <button
                            key={level}
                            disabled={player.isBankrupt || !hasFullSet || (isHigher && player.money < cost)}
                            onClick={() => onAssetAction(isHigher ? 'BUY_BUILDING' : 'SELL_BUILDING', selectedAsset.id, level)}
                            className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                              isCurrent ? 'bg-indigo-600 text-white border-indigo-600' : 
                              'bg-white border-slate-200 hover:border-indigo-600'
                            } ${(player.isBankrupt || !hasFullSet || (isHigher && player.money < cost)) && !isCurrent ? 'opacity-30 cursor-not-allowed' : ''}`}
                          >
                            <span className="text-xs font-bold">{level === 5 ? 'Villa' : `${level} BHK`}</span>
                            {!isCurrent && (
                              <span className="text-[10px] font-mono">
                                {isHigher ? `+₹${cost}` : `-₹${gain}`}
                              </span>
                            )}
                            {isCurrent && <CheckCircle2 size={14} />}
                          </button>
                        );
                      })}
                      {selectedAssetState.buildings > 0 && (
                        <button
                          onClick={() => onAssetAction('SELL_BUILDING', selectedAsset.id, 0)}
                          className="flex items-center justify-between p-3 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                        >
                          <span className="text-xs font-bold">Remove All Buildings</span>
                          <span className="text-[10px] font-mono">₹{selectedAssetState.buildings * (selectedAsset.housePrice || 0)}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Financial Actions</p>
                  {groupHasBuildings && selectedAssetState.buildings === 0 && (
                    <p className="text-[9px] text-red-500 font-bold italic">
                      ⚠️ Sell buildings in this color group first!
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    {selectedAssetState.isMortgaged ? (
                      <button
                        disabled={player.money < (selectedAsset.mortgage || 0)}
                        onClick={() => onAssetAction('UNMORTGAGE', selectedAsset.id)}
                        className="flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 text-white font-bold text-xs"
                      >
                        <Unlock size={14} />
                        Unmortgage
                      </button>
                    ) : (
                      <button
                        disabled={groupHasBuildings}
                        onClick={() => onAssetAction('MORTGAGE', selectedAsset.id)}
                        className="flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-800 text-white font-bold text-xs disabled:opacity-30"
                      >
                        <Lock size={14} />
                        Mortgage
                      </button>
                    )}
                    <button
                      disabled={groupHasBuildings}
                      onClick={() => setShowSellSelect(true)}
                      className="flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-red-600 text-red-600 font-bold text-xs disabled:opacity-30"
                    >
                      <Trash2 size={14} />
                      Sell Asset
                    </button>
                  </div>

                  <AnimatePresence>
                    {showSellSelect && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="mt-4 p-4 bg-red-50 rounded-2xl border border-red-100 space-y-3"
                      >
                        <div className="flex justify-between items-center">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-red-600">Select Buyer</p>
                          <button onClick={() => setShowSellSelect(false)} className="text-[10px] font-bold uppercase text-slate-400">Cancel</button>
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                          <button 
                            onClick={() => {
                              setPendingAssetAction({ action: 'SELL_PROPERTY', propertyId: selectedAsset.id, recipientId: 'bank' });
                              setShowPinEntry(true);
                              setShowSellSelect(false);
                            }}
                            className="flex items-center justify-between p-3 bg-white border border-red-200 rounded-xl hover:bg-red-100 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <Landmark size={14} className="text-red-600" />
                              <span className="text-xs font-bold">TN State Bank</span>
                            </div>
                            <span className="text-[10px] font-mono font-bold text-red-600">₹{selectedAsset.price}</span>
                          </button>
                          {otherPlayers.map(p => (
                            <button 
                              key={p.id}
                              onClick={() => {
                                setPendingAssetAction({ action: 'SELL_PROPERTY', propertyId: selectedAsset.id, recipientId: p.id });
                                setShowPinEntry(true);
                                setShowSellSelect(false);
                              }}
                              className="flex items-center justify-between p-3 bg-white border border-red-200 rounded-xl hover:bg-red-100 transition-colors"
                            >
                              <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: p.token.color }} />
                                <span className="text-xs font-bold">{p.name}</span>
                              </div>
                              <span className="text-[10px] font-mono font-bold text-red-600">₹{selectedAsset.price}</span>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>


                </div>
              </div>
            </div>
          );
        }

        return (
          <div className="flex flex-col h-full bg-slate-50 p-4">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Building2 size={20} />
              </div>
              <div>
                <h2 className="font-bold text-indigo-900">Assets</h2>
                <p className="text-[10px] text-indigo-600 uppercase font-bold tracking-widest">My Portfolio</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {/* Current Location Opportunity (Unowned) */}
              {isOnUnownedProperty && (
                <button 
                  onClick={() => {
                    setPendingTransaction({ 
                      amount: -(currentSpace.price || 0), 
                      recipientId: 'bank',
                      propertyId: currentSpace.id
                    });
                    setShowPinEntry(true);
                  }}
                  className="w-full bg-indigo-600 text-white rounded-xl p-3 shadow-lg flex items-center gap-3 hover:bg-indigo-700 transition-colors group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center shrink-0">
                    <Plus size={20} />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-[8px] font-bold uppercase tracking-widest opacity-60">Current Location: Unowned</p>
                    <p className="text-xs font-bold leading-tight">{currentSpace.name}</p>
                    <p className="text-[10px] font-mono font-bold mt-1">₹{currentSpace.price}</p>
                  </div>
                  <div className="px-3 py-1 bg-white text-indigo-600 rounded-lg text-[10px] font-black uppercase">Buy</div>
                </button>
              )}

              {playerProperties.length === 0 && !isOnUnownedProperty ? (
                <div className="h-full flex flex-col items-center justify-center opacity-20 text-center p-8">
                  <Building2 size={48} className="mb-4" />
                  <p className="text-sm font-bold uppercase tracking-widest">No properties owned yet</p>
                </div>
              ) : (
                playerProperties.map(prop => {
                  const state = propertyStates[prop.id];
                  return (
                    <button 
                      key={prop.id} 
                      onClick={() => setSelectedAssetId(prop.id)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-3 shadow-sm flex items-center gap-3 hover:border-indigo-600 transition-colors"
                    >
                      <div className="w-2 h-10 rounded-full" style={{ backgroundColor: prop.color || '#000' }} />
                      <div className="flex-1 text-left">
                        <p className="text-xs font-bold leading-none">{prop.name}</p>
                        <p className="text-[10px] opacity-50 uppercase mt-1">
                          {state.isMortgaged ? 'Mortgaged' : 
                           state.buildings === 5 ? 'Villa' : 
                           state.buildings > 0 ? `${state.buildings} BHK` : prop.type}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-mono font-bold">₹{prop.price}</p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        );
      case 'jail':
        return (
          <div className="flex flex-col h-full bg-slate-50 p-4 overflow-y-auto">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-white shadow-lg">
                <ShieldAlert size={20} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">Jail Status</h2>
                <p className="text-[10px] text-slate-600 uppercase font-bold tracking-widest">Prisoner ID: {player.id}</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-6 text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-2xl mb-4 border-2 border-slate-800">
                {player.isJailed ? '⛓️' : '🕊️'}
              </div>
              <h3 className="text-xl font-serif italic font-bold mb-1">
                {player.isJailed ? 'Currently Incarcerated' : 'Free Citizen'}
              </h3>
              <p className="text-xs opacity-60 mb-6 uppercase tracking-widest">
                {player.isJailed ? `Turns Served: ${player.jailTurns}/3` : 'No active warrants'}
              </p>

              {player.isJailed && (
                <div className="space-y-3">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-2">Ways to Get Out</p>
                  
                  <div className="grid grid-cols-1 gap-2">
                    <button 
                      disabled={player.isBankrupt || player.getOutOfJailFreeCards.length === 0}
                      onClick={() => onAssetAction('USE_BAIL_CARD', '')}
                      className={`flex items-center justify-between p-3 rounded-xl border transition-all ${(player.isBankrupt || player.getOutOfJailFreeCards.length === 0) ? 'bg-slate-50 border-slate-100 text-slate-400 opacity-50 cursor-not-allowed' : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'}`}
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 size={16} />
                        <span className="text-xs font-bold">Use Bail Card</span>
                      </div>
                      <span className="text-[10px] font-mono">Qty: {player.getOutOfJailFreeCards.length}</span>
                    </button>

                    <button 
                      disabled={player.isBankrupt || player.money < 200}
                      onClick={() => onAssetAction('PAY_JAIL_BAIL', '')}
                      className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                        (!player.isBankrupt && player.money >= 200) ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100' : 'bg-slate-50 border-slate-100 text-slate-400 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Wallet size={16} />
                        <span className="text-xs font-bold">Pay ₹200 Bail</span>
                      </div>
                      <span className="text-[10px] font-mono">Redirect to TNPAY</span>
                    </button>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-600">
                      <div className="flex items-center gap-2 mb-1">
                        <History size={16} />
                        <span className="text-xs font-bold">Roll Doubles</span>
                      </div>
                      <p className="text-[9px] opacity-60 leading-tight">Roll two of the same number on your turn to walk free immediately.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-auto bg-indigo-900 text-white p-4 rounded-2xl flex items-center gap-3">
              <div className="shrink-0"><Info size={20} /></div>
              <p className="text-[10px] leading-tight opacity-80">
                After 3 turns, you must pay ₹200 to leave if you haven't rolled doubles or used a card.
              </p>
            </div>
          </div>
        );
      case 'about':
        return (
          <div className="flex flex-col h-full bg-blue-50 p-4 overflow-y-auto">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Info size={20} />
              </div>
              <div>
                <h2 className="font-bold text-blue-900">About Phone</h2>
                <p className="text-[10px] text-blue-600 uppercase font-bold tracking-widest">System Info</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-blue-100 space-y-6">
              <div className="flex flex-col items-center gap-3">
                <div className="w-20 h-20 rounded-full border-4 border-black flex items-center justify-center text-4xl shadow-xl" style={{ backgroundColor: player.token.color }}>
                  {player.token.icon}
                </div>
                <h3 className="text-2xl font-serif italic font-bold">{player.name}</h3>
              </div>

              <div className="space-y-4 pt-4 border-t border-blue-50">
                <div className="flex justify-between text-xs">
                  <span className="opacity-50 uppercase font-bold tracking-widest">Status</span>
                  <span className={`font-bold ${player.isBankrupt ? 'text-red-500' : player.isDeclaredBankrupt ? 'text-orange-500' : 'text-emerald-600'}`}>
                    {player.isBankrupt ? 'BANKRUPT' : 
                     player.isDeclaredBankrupt ? 'DECLARED' :
                     player.rank === 1 ? '🥇 GOLD' : 
                     player.rank === 2 ? '🥈 SILVER' : 
                     player.rank === 3 ? '🥉 BRONZE' : 
                     'ACTIVE'}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="opacity-50 uppercase font-bold tracking-widest">Device ID</span>
                  <span className="font-mono">{player.id}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="opacity-50 uppercase font-bold tracking-widest">OS Version</span>
                  <span className="font-mono">TN-OS 1.0</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="opacity-50 uppercase font-bold tracking-widest">Token</span>
                  <span className="font-serif italic">{player.token.name}</span>
                </div>
              </div>
            </div>
          </div>
        );
      case 'bankruptcy':
        return (
          <div className="flex flex-col h-full bg-red-50 p-4 overflow-y-auto">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <ShieldAlert size={20} />
              </div>
              <div>
                <h2 className="font-bold text-red-900">Bankruptcy</h2>
                <p className="text-[10px] text-red-600 uppercase font-bold tracking-widest">Emergency Exit</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-red-100 space-y-6">
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-xs text-red-800 leading-relaxed">
                  Declaring bankruptcy will liquidate all your assets and end your participation in the game.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-red-700 uppercase ml-2">Surrender Assets To</label>
                  <select 
                    value={recipientId}
                    disabled={isLockedTransaction}
                    onChange={(e) => setRecipientId(e.target.value)}
                    className="w-full bg-white border border-red-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 font-bold text-sm disabled:opacity-50"
                  >
                    <option value="bank">🏦 Tamil Nadu State Bank</option>
                    {otherPlayers.map(p => (
                      <option key={p.id} value={p.id}>{p.token.icon} {p.name}</option>
                    ))}
                  </select>
                </div>

                <button 
                  disabled={player.isBankrupt || player.isDeclaredBankrupt}
                  onClick={handleBankruptcyRequest}
                  className="w-full bg-red-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-md hover:bg-red-700 transition-colors disabled:opacity-30"
                >
                  <Trash2 size={18} />
                  {player.isDeclaredBankrupt ? 'Bankruptcy Declared' : 'Declare Bankruptcy'}
                </button>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="flex flex-col h-full">
            {hasMandatoryPayment && (
              <div className="px-6 pt-4">
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-3 animate-pulse">
                  <ShieldAlert className="text-red-600" size={20} />
                  <p className="text-[10px] font-black text-red-900 uppercase tracking-tight">
                    Mandatory Payment Required! Resolve notifications to unlock.
                  </p>
                </div>
              </div>
            )}
            <div className="grid grid-cols-3 gap-6 p-6">
              <AppIcon id="jail" icon={<ShieldAlert className="text-red-600" />} label="Jail" disabled={hasMandatoryPayment} />
              <AppIcon id="contacts" icon={<Users className="text-blue-600" />} label="Contacts" disabled={hasMandatoryPayment} />
              <AppIcon id="about" icon={<Info className="text-slate-600" />} label="About" disabled={hasMandatoryPayment} />
              
              <AppIcon id="assets" icon={<Building2 className="text-indigo-600" />} label="Assets" />
              <AppIcon id="tnpay" icon={<Wallet className="text-emerald-600" />} label="TNPay" />
              <AppIcon id="bankruptcy" icon={<Trash2 className="text-red-600" />} label="Bankrupt" onClick={() => { 
                const paymentNotif = notifications.find(n => n.type === 'payment');
                if (paymentNotif) {
                  setRecipientId(paymentNotif.data?.recipientId || 'bank');
                  setActiveNotificationId(paymentNotif.id);
                  setIsLockedTransaction(true);
                }
                setActiveApp('bankruptcy'); 
              }} />
            </div>
          </div>
        );
    }
  };

  const AppIcon = ({ id, icon, label, onClick, disabled }: { id: AppId, icon: React.ReactNode, label: string, onClick?: () => void, disabled?: boolean }) => (
    <button 
      disabled={disabled}
      onClick={onClick || (() => setActiveApp(id))}
      className={`flex flex-col items-center gap-2 group ${disabled ? 'opacity-20 grayscale cursor-not-allowed' : ''}`}
    >
      <div className="w-14 h-14 bg-white rounded-2xl shadow-md border border-black/5 flex items-center justify-center transition-transform group-active:scale-90">
        {React.cloneElement(icon as React.ReactElement, { size: 28 })}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">{label}</span>
    </button>
  );

  return (
    <div className="relative w-[280px] h-[560px] bg-[#1a1a1a] rounded-[3rem] p-3 shadow-2xl border-[6px] border-[#333]">
      {/* Notch */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#1a1a1a] rounded-b-2xl z-50 flex items-center justify-center gap-2">
        <div className="w-2 h-2 bg-[#222] rounded-full" />
        <div className="w-12 h-1 bg-[#222] rounded-full" />
      </div>

      {/* Screen */}
      <div className="w-full h-full bg-[#f0f0f0] rounded-[2.2rem] overflow-hidden relative flex flex-col">
        {/* Status Bar / Pull-down handle */}
        <div 
          className="h-8 px-6 flex justify-between items-center text-[10px] font-bold opacity-40 pt-2 cursor-pointer hover:bg-black/5 transition-colors group"
          onClick={() => setShowNotificationCenter(true)}
        >
          <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <div className="flex gap-1 items-center">
            {notifications.length > 0 && (
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-2 h-2 rounded-full animate-pulse mr-1" 
                style={{ backgroundColor: getNotificationPriorityColor(notifications) || 'transparent' }}
              />
            )}
            <div className="w-3 h-3 bg-black rounded-full scale-50" />
            <div className="w-3 h-3 bg-black rounded-full scale-50" />
          </div>
          {/* Subtle pull handle indicator */}
          <div className="absolute top-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-black/10 rounded-full group-hover:bg-black/20 transition-colors" />
        </div>

        {/* Notification Center Pull-down */}
        <AnimatePresence>
          {showNotificationCenter && (
            <motion.div
              initial={{ y: '-100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute inset-0 bg-slate-900/95 backdrop-blur-xl z-[100] flex flex-col"
            >
              <div className="p-6 flex-1 overflow-y-auto">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-white text-xl font-bold">Notifications</h2>
                  <button 
                    onClick={() => setShowNotificationCenter(false)}
                    className="text-white/40 hover:text-white p-2"
                  >
                    <ArrowLeft size={24} className="rotate-90" />
                  </button>
                </div>

                {notifications.length === 0 ? (
                  <div className="h-40 flex flex-col items-center justify-center text-white/20">
                    <Bell size={48} className="mb-4" />
                    <p className="text-sm font-bold uppercase tracking-widest">No new notifications</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {notifications.map(notif => (
                      <div 
                        key={notif.id}
                        className="bg-white/10 border border-white/5 rounded-2xl p-4 space-y-4"
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 ${
                            notif.type === 'payment' && notif.appId === 'tnpay' && (notif.data?.amount || 0) < 0 ? 'bg-red-600' : 
                            notif.appId === 'jail' ? 'bg-black' :
                            notif.appId === 'assets' && notif.type === 'payment' ? 'bg-blue-600' :
                            'bg-emerald-600'
                          }`}>
                            {notif.type === 'payment' ? <Wallet size={20} /> : 
                             notif.type === 'alert' ? <ShieldAlert size={20} /> : <Bell size={20} />}
                          </div>
                          <div className="flex-1">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-white/40 mb-1">{notif.title}</p>
                            <p className="text-white font-bold leading-tight">{notif.message}</p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          {notif.appId === 'tnpay' && notif.type === 'payment' ? (
                            <button 
                              onClick={() => handleAcceptNotification(notif)}
                              className="w-full py-3 bg-emerald-600 text-white rounded-xl text-[10px] font-bold uppercase hover:bg-emerald-700 transition-colors"
                            >
                              Accept
                            </button>
                          ) : notif.appId === 'assets' && notif.type === 'payment' ? (
                            <>
                              <button 
                                onClick={() => onClearNotification(notif.id)}
                                className="flex-1 py-3 bg-white/5 text-white/60 rounded-xl text-[10px] font-bold uppercase hover:bg-white/10 transition-colors"
                              >
                                Deny
                              </button>
                              <button 
                                onClick={() => handleAcceptNotification(notif)}
                                className="flex-1 py-3 bg-emerald-600 text-white rounded-xl text-[10px] font-bold uppercase hover:bg-emerald-700 transition-colors"
                              >
                                Accept
                              </button>
                            </>
                          ) : (
                            <>
                              <button 
                                onClick={() => onClearNotification(notif.id)}
                                className="flex-1 py-3 bg-white/5 text-white/60 rounded-xl text-[10px] font-bold uppercase hover:bg-white/10 transition-colors"
                              >
                                Dismiss
                              </button>
                              <button 
                                onClick={() => handleAcceptNotification(notif)}
                                className="flex-1 py-3 bg-emerald-600 text-white rounded-xl text-[10px] font-bold uppercase hover:bg-emerald-700 transition-colors"
                              >
                                Open App
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Pull-up Handle */}
              <div 
                className="h-12 flex items-center justify-center cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => setShowNotificationCenter(false)}
              >
                <div className="w-12 h-1.5 bg-white/20 rounded-full" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* App Content */}
        <div className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeApp}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full"
            >
              {renderApp()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Bar */}
        <div className="h-12 bg-white/80 backdrop-blur-md border-t border-black/5 flex items-center justify-around px-8">
          <button 
            onClick={() => setActiveApp('home')}
            className={`p-2 rounded-full transition-colors ${activeApp === 'home' ? 'bg-black/5 text-black' : 'text-black/20'}`}
          >
            <Home size={20} />
          </button>
          {activeApp !== 'home' && (
            <button 
              onClick={() => setActiveApp('home')}
              className="p-2 text-black/20"
            >
              <ArrowLeft size={20} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
