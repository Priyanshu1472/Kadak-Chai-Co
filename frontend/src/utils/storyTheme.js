// Visual identity per AI category, used by the story wall and the story page.
// Built only from the existing Kadak Chai palette. `tone` tells buttons whether
// they sit on a light or a dark background.
export const STORY_THEMES = {
  funny: {
    card: 'bg-chai-300 text-brew-900',
    chip: 'bg-brew-900 text-chai-300',
    muted: 'text-brew-900/70',
    accent: 'text-brew-900/25',
    avatar: 'bg-brew-900 text-chai-300',
    link: 'text-brew-900 hover:text-brew-800',
    tone: 'light',
  },
  nostalgic: {
    card: 'bg-brew-900 text-cream-50',
    chip: 'bg-chai-300 text-brew-900',
    muted: 'text-cream-100/70',
    accent: 'text-chai-300/35',
    avatar: 'bg-chai-400 text-brew-950',
    link: 'text-chai-300 hover:text-chai-300/80',
    tone: 'dark',
  },
  wholesome: {
    card: 'bg-white text-brew-900 ring-1 ring-brew-900/5',
    chip: 'bg-chai-500 text-white',
    muted: 'text-brew-900/60',
    accent: 'text-chai-300/70',
    avatar: 'bg-gradient-to-br from-chai-300 to-chai-500 text-white',
    link: 'text-chai-700 hover:text-chai-600',
    tone: 'light',
  },
  other: {
    card: 'bg-cream-50 text-brew-900 ring-1 ring-chai-300/50',
    chip: 'bg-cream-200 text-chai-700',
    muted: 'text-brew-900/60',
    accent: 'text-chai-300/60',
    avatar: 'bg-cream-200 text-chai-700',
    link: 'text-chai-700 hover:text-chai-600',
    tone: 'light',
  },
};

export function themeFor(category) {
  return STORY_THEMES[category] ?? STORY_THEMES.other;
}
