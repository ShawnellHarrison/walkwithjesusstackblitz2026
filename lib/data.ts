export const DAILY_SCRIPTURES = [
  { verse: "Be still, and know that I am God.", reference: "Psalm 46:10" },
  { verse: "I can do all things through Christ who strengthens me.", reference: "Philippians 4:13" },
  { verse: "The Lord is my shepherd; I shall not want.", reference: "Psalm 23:1" },
  { verse: "For I know the plans I have for you, declares the Lord, plans to prosper you.", reference: "Jeremiah 29:11" },
  { verse: "Cast all your anxiety on him because he cares for you.", reference: "1 Peter 5:7" },
  { verse: "Come to me, all you who are weary and burdened, and I will give you rest.", reference: "Matthew 11:28" },
  { verse: "The Lord will fight for you; you need only to be still.", reference: "Exodus 14:14" },
  { verse: "Do not be anxious about anything, but in every situation, by prayer and petition, present your requests to God.", reference: "Philippians 4:6" },
  { verse: "He gives strength to the weary and increases the power of the weak.", reference: "Isaiah 40:29" },
  { verse: "Trust in the Lord with all your heart and lean not on your own understanding.", reference: "Proverbs 3:5" },
  { verse: "The joy of the Lord is your strength.", reference: "Nehemiah 8:10" },
  { verse: "God is within her, she will not fall.", reference: "Psalm 46:5" },
  { verse: "Your body is a temple of the Holy Spirit.", reference: "1 Corinthians 6:19" },
  { verse: "Therefore, if anyone is in Christ, the new creation has come.", reference: "2 Corinthians 5:17" },
];

export const MOOD_OPTIONS = [
  { value: 'peaceful', label: 'Peaceful', icon: '🕊️', color: 'from-sage-100 to-sage-200', textColor: 'text-sage-700' },
  { value: 'grateful', label: 'Grateful', icon: '🙏', color: 'from-gold-100 to-gold-200', textColor: 'text-gold-700' },
  { value: 'hopeful', label: 'Hopeful', icon: '✨', color: 'from-amber-50 to-amber-100', textColor: 'text-amber-700' },
  { value: 'motivated', label: 'Motivated', icon: '💪', color: 'from-orange-50 to-orange-100', textColor: 'text-orange-700' },
  { value: 'tired', label: 'Tired', icon: '🌙', color: 'from-blue-50 to-blue-100', textColor: 'text-blue-700' },
  { value: 'anxious', label: 'Anxious', icon: '🌊', color: 'from-cyan-50 to-cyan-100', textColor: 'text-cyan-700' },
  { value: 'overwhelmed', label: 'Overwhelmed', icon: '🌧️', color: 'from-slate-50 to-slate-100', textColor: 'text-slate-700' },
  { value: 'disconnected', label: 'Disconnected', icon: '🍂', color: 'from-stone-50 to-stone-100', textColor: 'text-stone-700' },
];

export const MOOD_RESPONSES: Record<string, { verse: string; reference: string; encouragement: string }> = {
  peaceful: {
    verse: "Be still, and know that I am God.",
    reference: "Psalm 46:10",
    encouragement: "Your spirit is aligned. Let this peace flow into your movement and reflection today.",
  },
  grateful: {
    verse: "Give thanks in all circumstances.",
    reference: "1 Thessalonians 5:18",
    encouragement: "Gratitude opens the heart to receive more. Let thankfulness be your prayer today.",
  },
  hopeful: {
    verse: "For I know the plans I have for you, declares the Lord.",
    reference: "Jeremiah 29:11",
    encouragement: "Hope is the anchor of your soul. Walk forward with confidence in His promises.",
  },
  motivated: {
    verse: "I can do all things through Christ who strengthens me.",
    reference: "Philippians 4:13",
    encouragement: "Channel this energy into movement and purpose. Your body and spirit move as one.",
  },
  tired: {
    verse: "Come to me, all you who are weary, and I will give you rest.",
    reference: "Matthew 11:28",
    encouragement: "Rest is sacred. Give yourself grace today. Even gentle movement is worship.",
  },
  anxious: {
    verse: "Cast all your anxiety on him because he cares for you.",
    reference: "1 Peter 5:7",
    encouragement: "Your worries are held by loving hands. Take a slow breath, and begin with gentleness.",
  },
  overwhelmed: {
    verse: "The Lord will fight for you; you need only to be still.",
    reference: "Exodus 14:14",
    encouragement: "You don't have to carry this alone. One small step is enough. He is with you.",
  },
  disconnected: {
    verse: "Draw near to God, and He will draw near to you.",
    reference: "James 4:8",
    encouragement: "Even in disconnection, you are not alone. A simple prayer is a bridge home.",
  },
};

export const PRAYER_CATEGORIES = [
  { value: 'healing', label: 'Healing', color: 'text-rose-600' },
  { value: 'anxiety', label: 'Anxiety', color: 'text-blue-600' },
  { value: 'gratitude', label: 'Gratitude', color: 'text-amber-600' },
  { value: 'family', label: 'Family', color: 'text-green-600' },
  { value: 'grief', label: 'Grief', color: 'text-slate-600' },
  { value: 'strength', label: 'Strength', color: 'text-orange-600' },
  { value: 'guidance', label: 'Guidance', color: 'text-teal-600' },
  { value: 'purpose', label: 'Purpose', color: 'text-yellow-600' },
  { value: 'other', label: 'Other', color: 'text-stone-600' },
];

export const ACTIVITY_TYPES = [
  { value: 'walking', label: 'Walking', icon: '🚶', description: 'Move at your own pace' },
  { value: 'stretching', label: 'Stretching', icon: '🧘', description: 'Release and restore' },
  { value: 'breathing', label: 'Breathing', icon: '🌬️', description: 'Calm the mind' },
  { value: 'mobility', label: 'Mobility', icon: '🌿', description: 'Flow with intention' },
  { value: 'recovery', label: 'Recovery', icon: '💆', description: 'Rest and heal' },
  { value: 'fitness', label: 'Fitness', icon: '💪', description: 'Strengthen your temple' },
];

export function getDailyScripture() {
  const day = new Date().getDay();
  const index = (new Date().getDate() + day) % DAILY_SCRIPTURES.length;
  return DAILY_SCRIPTURES[index];
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}
