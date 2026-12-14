// Product identity in one place. The name is a placeholder until the team
// picks one; change it here and the sidebar, mark and browser title follow.
export const brand = {
  name: 'App Name',
  tagline: 'Candidate history',
}

export function BrandMark() {
  return <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="currentColor" />
    <rect x="8" y="18" width="4" height="6" rx="1.5" fill="#fff" opacity=".55" />
    <rect x="14" y="13" width="4" height="11" rx="1.5" fill="#fff" opacity=".8" />
    <rect x="20" y="8" width="4" height="16" rx="1.5" fill="#fff" />
  </svg>
}

type IconName = 'pipeline' | 'profiles' | 'reviews' | 'info' | 'shield' | 'alert'

const paths: Record<IconName, string> = {
  pipeline: 'M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v5h-4z',
  profiles: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18.5 14.5A6.5 6.5 0 0 1 21.5 20',
  reviews: 'M9 12l2 2 4-4M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01',
  shield: 'M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z',
  alert: 'M12 3l9.5 17h-19zM12 10v4M12 17h.01',
}

export function Icon({ name }: { name: IconName }) {
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}
