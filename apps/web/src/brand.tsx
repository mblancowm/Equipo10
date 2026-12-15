import '@fontsource-variable/ibm-plex-sans'

export const brand = {
  name: 'Candidate Pipeline',
  tagline: 'Hiring history and review',
}

export type IconName = 'pipeline' | 'profiles' | 'reviews' | 'info' | 'shield' | 'alert' | 'sun' | 'moon'

const iconPaths: Record<IconName, string> = {
  pipeline: 'M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z',
  profiles: 'M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM4 20a8 8 0 0 1 16 0M18 5.5a3.5 3.5 0 0 1 0 6.5M19 14.5a6.4 6.4 0 0 1 3 5.5',
  reviews: 'm8.5 12.5 2.3 2.3 4.7-5M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 8h.01',
  shield: 'm12 3 7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3Z',
  alert: 'M12 3 22 21H2L12 3ZM12 9v5M12 17h.01',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42',
  moon: 'M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5a8.6 8.6 0 1 0 12 12Z',
}

export function Icon({ name }: { name: IconName }) {
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={iconPaths[name]} /></svg>
}

export function BrandMark() {
  return <svg className="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
    <rect x="4" y="5" width="10" height="8" rx="2" />
    <rect x="18" y="5" width="10" height="8" rx="2" />
    <rect x="4" y="19" width="24" height="8" rx="2" />
  </svg>
}
