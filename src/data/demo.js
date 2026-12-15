export const MOODS = [
  { id: 'senang', label: 'Senang', emoji: '\u{1F604}', score: 5, color: '#FFD966' },
  { id: 'tenang', label: 'Tenang', emoji: '\u{1F60C}', score: 4, color: '#A8DDB5' },
  { id: 'biasa', label: 'Biasa saja', emoji: '\u{1F610}', score: 3, color: '#DDF0FC' },
  { id: 'lelah', label: 'Lelah', emoji: '\u{1F971}', score: 2, color: '#C9B8F0' },
  { id: 'cemas', label: 'Cemas', emoji: '\u{1F61F}', score: 2, color: '#FFE3CC' },
  { id: 'sedih', label: 'Sedih', emoji: '\u{1F622}', score: 1, color: '#9DB4F0' },
]

export const NAV = [
  { to: '/dashboard', label: 'Beranda', icon: 'Home', main: true },
  { to: '/diary', label: 'Digital Diary', icon: 'BookHeart', main: true },
  { to: '/mood', label: 'Mood Tracker', icon: 'Smile', main: true },
  { to: '/fomo-check', label: 'FoMO Check', icon: 'Compass' },
  { to: '/insight', label: 'Digital Insight', icon: 'LineChart' },
  { to: '/challenge', label: 'Self Challenge', icon: 'Target', main: true },
  { to: '/mindful', label: 'Mindful Break', icon: 'Wind' },
  { to: '/pet', label: 'Pet QUOKKA', icon: 'Heart' },
  { to: '/profile', label: 'Profil', icon: 'UserRound', main: true },
]

// Mood 6 hari terakhir (data demo); hari ini diambil dari input pengguna.
export const DEMO_WEEK = [
  { day: 'Rab', score: 3 },
  { day: 'Kam', score: 4 },
  { day: 'Jum', score: 2 },
  { day: 'Sab', score: 5 },
  { day: 'Min', score: 4 },
  { day: 'Sen', score: 3 },
]

export const DEMO_CHALLENGE = { title: '1 jam sebelum tidur tanpa scrolling', done: 3, total: 7 }
export const DEMO_DIARY_STREAK = { done: 4, total: 7 }
