import { HabitObject, Address, ObjectID } from '../types';
import { LEVEL_THRESHOLDS, ONE_DAY_MS, CATEGORY_IMAGES } from '../constants';
import { MOCK_WALLET_ADDRESS } from '../constants';

// Simulated "On-Chain" Storage
let LEDGER_HABITS: HabitObject[] = [
  {
    id: "0x1234...abcd",
    owner: MOCK_WALLET_ADDRESS,
    name: "Morning Meditation",
    description: "10 minutes of mindfulness every morning.",
    category: "Mindfulness",
    streak: 5,
    level: 2,
    totalCheckIns: 12,
    lastCheckInTimestamp: Date.now() - (ONE_DAY_MS * 0.8), // Checked in ~19 hours ago
    createdAt: Date.now() - (ONE_DAY_MS * 12),
    nftImage: CATEGORY_IMAGES.Mindfulness
  }
];

// Helper to generate IDs
const generateID = (): ObjectID => `0x${Math.random().toString(16).slice(2, 10)}...${Math.random().toString(16).slice(2, 6)}`;

export const MockChainService = {
  
  // Script: get_owned_objects<Habit>(address)
  getHabits: async (address: Address): Promise<HabitObject[]> => {
    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 600)); 
    return LEDGER_HABITS.filter(h => h.owner === address);
  },

  // Transaction: create_habit(name, description, category, nftImage)
  mintHabit: async (owner: Address, name: string, description: string, category: any, nftImage?: string): Promise<HabitObject> => {
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    // Use provided NFT image or fallback to category default
    const finalImage = nftImage || CATEGORY_IMAGES[category as keyof typeof CATEGORY_IMAGES] || CATEGORY_IMAGES.Productivity;

    const newHabit: HabitObject = {
      id: generateID(),
      owner,
      name,
      description,
      category,
      streak: 0,
      level: 1,
      totalCheckIns: 0,
      lastCheckInTimestamp: 0,
      createdAt: Date.now(),
      nftImage: finalImage
    };

    LEDGER_HABITS.push(newHabit);
    return newHabit;
  },

  // Transaction: check_in(object_id)
  checkIn: async (habitId: ObjectID): Promise<{ success: boolean; habit?: HabitObject; message: string }> => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const habitIndex = LEDGER_HABITS.findIndex(h => h.id === habitId);
    if (habitIndex === -1) {
      return { success: false, message: "Object not found on-chain." };
    }

    const habit = LEDGER_HABITS[habitIndex];
    const now = Date.now();
    const timeDiff = now - habit.lastCheckInTimestamp;

    // Logic: Prevent double check-in within same calendar day (simplified to 18h cooldown for demo)
    // In a real Move contract, we would use epoch timestamps
    const COOLDOWN = 18 * 60 * 60 * 1000; // 18 hours

    if (habit.lastCheckInTimestamp > 0 && timeDiff < COOLDOWN) {
       return { success: false, message: "Cooldown active. Try again later." };
    }

    // Logic: Streak Reset
    // If more than 48 hours passed, streak resets
    let newStreak = habit.streak;
    if (timeDiff > (48 * 60 * 60 * 1000) && habit.lastCheckInTimestamp !== 0) {
      newStreak = 0;
    }

    newStreak += 1;
    
    // Logic: Level Up
    let newLevel = habit.level;
    // Find highest level threshold met
    for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
        if (newStreak >= LEVEL_THRESHOLDS[i]) {
            newLevel = i + 1;
            break;
        }
    }

    const updatedHabit = {
      ...habit,
      streak: newStreak,
      level: newLevel,
      totalCheckIns: habit.totalCheckIns + 1,
      lastCheckInTimestamp: now
    };

    LEDGER_HABITS[habitIndex] = updatedHabit;

    return { success: true, habit: updatedHabit, message: "Check-in successful! On-chain state updated." };
  }
};