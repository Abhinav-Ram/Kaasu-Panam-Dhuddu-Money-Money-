export type SpaceType = 'PROPERTY' | 'RAILWAY' | 'UTILITY' | 'GO' | 'TAX' | 'CHANCE' | 'COMMUNITY_CHEST' | 'JAIL' | 'FREE_PARKING' | 'GO_TO_JAIL';

export interface Property {
  id: string;
  name: string;
  type: SpaceType;
  color?: string;
  price?: number;
  rent?: number;
  rentWithHouse?: number[]; // [1 house, 2 houses, 3 houses, 4 houses, villa]
  housePrice?: number;
  mortgage?: number;
  description?: string;
}

export const BOARD_DATA: Property[] = [
  { id: 'go', name: 'Vaanga', type: 'GO', description: 'Collect Rs. 200 as you pass' },
  { 
    id: 'dhanushkodi', 
    name: 'Dhanushkodi', 
    type: 'PROPERTY', 
    color: '#9333ea', // Purple
    price: 60, 
    rent: 2, 
    rentWithHouse: [10, 30, 90, 160, 250], 
    housePrice: 50, 
    mortgage: 30 
  },
  { id: 'community_chest_1', name: 'Anjara Petti', type: 'COMMUNITY_CHEST' },
  { 
    id: 'poompuhar', 
    name: 'Poompuhar', 
    type: 'PROPERTY', 
    color: '#9333ea', // Purple
    price: 60, 
    rent: 4, 
    rentWithHouse: [20, 60, 180, 320, 450], 
    housePrice: 50, 
    mortgage: 30 
  },
  { id: 'income_tax', name: 'GST', type: 'TAX', price: 200 },
  { id: 'railway_1', name: 'Chennai Central', type: 'RAILWAY', price: 200, mortgage: 100 },
  { 
    id: 'kancheepuram', 
    name: 'Kancheepuram', 
    type: 'PROPERTY', 
    color: '#0ea5e9', // Light Blue
    price: 100, 
    rent: 6, 
    rentWithHouse: [30, 90, 270, 400, 550], 
    housePrice: 50, 
    mortgage: 50 
  },
  { id: 'chance_1', name: 'Nalla Naal', type: 'CHANCE' },
  { 
    id: 'thanjavur', 
    name: 'Thanjavur', 
    type: 'PROPERTY', 
    color: '#0ea5e9', // Light Blue
    price: 100, 
    rent: 6, 
    rentWithHouse: [30, 90, 270, 400, 550], 
    housePrice: 50, 
    mortgage: 50 
  },
  { 
    id: 'kumbakonam', 
    name: 'Kumbakonam', 
    type: 'PROPERTY', 
    color: '#0ea5e9', // Light Blue
    price: 120, 
    rent: 8, 
    rentWithHouse: [40, 100, 300, 450, 600], 
    housePrice: 50, 
    mortgage: 60 
  },
  { id: 'jail', name: 'Local Jail', type: 'JAIL' },
  { 
    id: 'chidambaram', 
    name: 'Chidambaram', 
    type: 'PROPERTY', 
    color: '#ec4899', // Pink
    price: 140, 
    rent: 10, 
    rentWithHouse: [50, 150, 450, 625, 750], 
    housePrice: 100, 
    mortgage: 70 
  },
  { id: 'utility_1', name: 'TANGEDCO', type: 'UTILITY', price: 150, mortgage: 75 },
  { 
    id: 'tiruvannamalai', 
    name: 'Tiruvannamalai', 
    type: 'PROPERTY', 
    color: '#ec4899', // Pink
    price: 140, 
    rent: 10, 
    rentWithHouse: [50, 150, 450, 625, 750], 
    housePrice: 100, 
    mortgage: 70 
  },
  { 
    id: 'madurai', 
    name: 'Madurai', 
    type: 'PROPERTY', 
    color: '#ec4899', // Pink
    price: 160, 
    rent: 12, 
    rentWithHouse: [60, 180, 500, 700, 900], 
    housePrice: 100, 
    mortgage: 80 
  },
  { id: 'railway_2', name: 'Madurai Junction', type: 'RAILWAY', price: 200, mortgage: 100 },
  { 
    id: 'yercaud', 
    name: 'Yercaud', 
    type: 'PROPERTY', 
    color: '#f97316', // Orange
    price: 180, 
    rent: 14, 
    rentWithHouse: [70, 200, 550, 750, 950], 
    housePrice: 100, 
    mortgage: 90 
  },
  { id: 'community_chest_2', name: 'Anjara Petti', type: 'COMMUNITY_CHEST' },
  { 
    id: 'kodaikanal', 
    name: 'Kodaikanal', 
    type: 'PROPERTY', 
    color: '#f97316', // Orange
    price: 180, 
    rent: 14, 
    rentWithHouse: [70, 200, 550, 750, 950], 
    housePrice: 100, 
    mortgage: 90 
  },
  { 
    id: 'ooty', 
    name: 'Ooty', 
    type: 'PROPERTY', 
    color: '#f97316', // Orange
    price: 200, 
    rent: 16, 
    rentWithHouse: [80, 220, 600, 800, 1000], 
    housePrice: 100, 
    mortgage: 100 
  },
  { id: 'free_parking', name: 'Ooty Holiday', type: 'FREE_PARKING' },
  { 
    id: 'salem', 
    name: 'Salem', 
    type: 'PROPERTY', 
    color: '#ef4444', // Red
    price: 220, 
    rent: 18, 
    rentWithHouse: [90, 250, 700, 875, 1050], 
    housePrice: 150, 
    mortgage: 110 
  },
  { id: 'chance_2', name: 'Nalla Naal', type: 'CHANCE' },
  { 
    id: 'erode', 
    name: 'Erode', 
    type: 'PROPERTY', 
    color: '#ef4444', // Red
    price: 220, 
    rent: 18, 
    rentWithHouse: [90, 250, 700, 875, 1050], 
    housePrice: 150, 
    mortgage: 110 
  },
  { 
    id: 'tiruppur', 
    name: 'Tiruppur', 
    type: 'PROPERTY', 
    color: '#ef4444', // Red
    price: 240, 
    rent: 20, 
    rentWithHouse: [100, 300, 750, 925, 1100], 
    housePrice: 150, 
    mortgage: 120 
  },
  { id: 'railway_3', name: 'Coimbatore North', type: 'RAILWAY', price: 200, mortgage: 100 },
  { 
    id: 'coimbatore', 
    name: 'Coimbatore', 
    type: 'PROPERTY', 
    color: '#eab308', // Yellow
    price: 260, 
    rent: 22, 
    rentWithHouse: [110, 330, 800, 975, 1150], 
    housePrice: 150, 
    mortgage: 130 
  },
  { 
    id: 'tuticorin', 
    name: 'Tuticorin', 
    type: 'PROPERTY', 
    color: '#eab308', // Yellow
    price: 260, 
    rent: 22, 
    rentWithHouse: [110, 330, 800, 975, 1150], 
    housePrice: 150, 
    mortgage: 130 
  },
  { id: 'utility_2', name: 'TWAD Board', type: 'UTILITY', price: 150, mortgage: 75 },
  { 
    id: 'trichy', 
    name: 'Tiruchirappalli', 
    type: 'PROPERTY', 
    color: '#eab308', // Yellow
    price: 280, 
    rent: 24, 
    rentWithHouse: [120, 360, 850, 1025, 1200], 
    housePrice: 150, 
    mortgage: 140 
  },
  { id: 'go_to_jail', name: 'Vaanga to Jail', type: 'GO_TO_JAIL' },
  { 
    id: 'besant_nagar', 
    name: 'Besant Nagar', 
    type: 'PROPERTY', 
    color: '#22c55e', // Green
    price: 300, 
    rent: 26, 
    rentWithHouse: [130, 390, 900, 1100, 1275], 
    housePrice: 200, 
    mortgage: 150 
  },
  { 
    id: 'anna_nagar', 
    name: 'Anna Nagar', 
    type: 'PROPERTY', 
    color: '#22c55e', // Green
    price: 300, 
    rent: 26, 
    rentWithHouse: [130, 390, 900, 1100, 1275], 
    housePrice: 200, 
    mortgage: 150 
  },
  { id: 'community_chest_3', name: 'Anjara Petti', type: 'COMMUNITY_CHEST' },
  { 
    id: 'poes_garden', 
    name: 'Poes Garden', 
    type: 'PROPERTY', 
    color: '#22c55e', // Green
    price: 320, 
    rent: 28, 
    rentWithHouse: [150, 450, 1000, 1200, 1400], 
    housePrice: 200, 
    mortgage: 160 
  },
  { id: 'railway_4', name: 'Trichy Fort', type: 'RAILWAY', price: 200, mortgage: 100 },
  { id: 'chance_3', name: 'Nalla Naal', type: 'CHANCE' },
  { 
    id: 'boat_club', 
    name: 'Boat Club Road', 
    type: 'PROPERTY', 
    color: '#1d4ed8', // Dark Blue
    price: 350, 
    rent: 35, 
    rentWithHouse: [175, 500, 1100, 1300, 1500], 
    housePrice: 200, 
    mortgage: 175 
  },
  { id: 'luxury_tax', name: 'TIPS', type: 'TAX', price: 100 },
  { 
    id: 'marina', 
    name: 'Marina Beach', 
    type: 'PROPERTY', 
    color: '#1d4ed8', // Dark Blue
    price: 400, 
    rent: 50, 
    rentWithHouse: [200, 600, 1400, 1700, 2000], 
    housePrice: 200, 
    mortgage: 200 
  },
];

export interface Card {
  text: string;
  action: string;
}

export const CHANCE_CARDS: Card[] = [
  { text: "Catch the Vaigai Express to 'Vaanga'. Collect Rs.200", action: "MOVE_TO_GO" },
  { text: "Advance to Tiruppur. If you pass 'Vaanga', collect Rs.200.", action: "MOVE_TO(tiruppur)" },
  { text: "Advance to Chidambaram. If you pass 'Vaanga', collect Rs.200.", action: "MOVE_TO(chidambaram)" },
  { text: "Advance token to the nearest Utility. If unowned, you may buy it from the Bank. If owned, throw dice and pay the owner a total 10 (ten) times the amount thrown.", action: "MOVE_TO_NEAREST_UTILITY" },
  { text: "Advance to the nearest Railway Station. If unowned, you may buy it from the Bank. If owned, pay the owner twice the rent to which they are otherwise entitled.", action: "MOVE_TO_NEAREST_RAILWAY" },
  { text: "TNEB Refund for over-calculated units. Receive ₹50.", action: "COLLECT(50)" },
  { text: "Anticipatory Bail: Present this to the Chennai Traffic Police. This card may be kept until needed, traded, or sold.", action: "GET_OUT_OF_JAIL_FREE" },
  { text: "Your bus is stuck in a traffic jam due to CMRL construction. 'Vaanga' back three spaces.", action: "MOVE_BACK(3)" },
  { text: "Caught by Chennai Traffic Police. 'Vaanga' directly to Jail. Do not pass 'Vaanga', do not collect Rs. 200.", action: "GO_TO_JAIL" },
  { text: "Make general repairs on all your property: For each BHK pay Rs.25, For each Villa pay Rs.100.", action: "REPAIRS(25, 100)" },
  { text: "Take a trip to Chennai Central. If you pass 'Vaanga', collect Rs.200.", action: "MOVE_TO(railway_1)" },
  { text: "Take a walk on the Marina Beach.", action: "MOVE_TO(marina)" },
  { text: "Elected as Sangam President. Pay each member Rs.50.", action: "PAY_PLAYERS(50)" },
  { text: "Real estate appreciation on your OMR plot. Receive ₹150.", action: "COLLECT(150)" }
];

export const COMMUNITY_CHEST_CARDS: Card[] = [
  { text: "Catch the Vaigai Express to 'Vaanga'. Collect Rs.200", action: "MOVE_TO_GO" },
  { text: "Error in your favor at State Bank of India. Collect Rs.200.", action: "COLLECT(200)" },
  { text: "Apollo Hospital consultation fee. Pay ₹50.", action: "PAY(50)" },
  { text: "Sold shares in a local TNPL-ancillary factory. Receive ₹50.", action: "COLLECT(50)" },
  { text: "Anticipatory Bail: Present this to the Chennai Traffic Police. This card may be kept until needed, traded, or sold.", action: "GET_OUT_OF_JAIL_FREE" },
  { text: "Caught by Chennai Traffic Police. 'Vaanga' directly to Jail. Do not pass 'Vaanga', do not collect Rs. 200.", action: "GO_TO_JAIL" },
  { text: "Grand Opera Night. Margazhi Sabha Season Ticket sales. Collect ₹50 from every player.", action: "COLLECT_FROM_PLAYERS(50)" },
  { text: "Pongal Festival Bonus received! Collect ₹100.", action: "COLLECT(100)" },
  { text: "IT Return filed at the Auditor’s office. Collect ₹20.", action: "COLLECT(20)" },
  { text: "It is your Birthday! Your friends take you for a Biryani treat. Collect ₹10 from every player.", action: "COLLECT_FROM_PLAYERS(10)" },
  { text: "LIC policy matures. Collect ₹100.", action: "COLLECT(100)" },
  { text: "Bill from GEM Hospital for spicy food recovery. Pay ₹50.", action: "PAY(50)" },
  { text: "Donation for LKG admission in a Matriculation school. Pay ₹50.", action: "PAY(50)" },
  { text: "Received fee for Vastu Consultation. Receive ₹25.", action: "COLLECT(25)" },
  { text: "The Corporation of Chennai digs up roads for stormwater drains. Pay ₹40 per BHK and ₹115 per Villa.", action: "REPAIRS(40, 115)" },
  { text: "Won Second Prize in the Jallikattu Festival. Collect Rs.10.", action: "COLLECT(10)" },
  { text: "Inherit Rs.100 from your Thatha’s estate.", action: "COLLECT(100)" }
];
