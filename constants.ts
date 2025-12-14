export const MOCK_WALLET_ADDRESS = "0x4ed4783c18723908b53f64121a8185e55682f28b6cf6c7ff883f2e7cfb028172";

export const LEVEL_THRESHOLDS = [
  0,   // Level 1
  3,   // Level 2
  7,   // Level 3
  14,  // Level 4
  30,  // Level 5
  60,  // Level 6
  100, // Level 7
  365  // Level 8 (Master)
];

export const HABIT_CATEGORIES = [
  'Health',
  'Productivity',
  'Mindfulness',
  'Skill'
] as const;

export const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// Placeholder images for Habit NFTs based on category
export const CATEGORY_IMAGES = {
  Health: "https://picsum.photos/id/429/400/400",
  Productivity: "https://picsum.photos/id/175/400/400",
  Mindfulness: "https://picsum.photos/id/104/400/400",
  Skill: "https://picsum.photos/id/3/400/400"
};