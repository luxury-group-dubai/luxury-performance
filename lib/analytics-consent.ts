export const consentStorageKey = 'lxp:analytics-consent:v1';
export type AnalyticsConsent = 'accepted' | 'rejected';

export function isLiveAnalyticsHost(hostname: string) {
  return hostname === 'luxuryperformance.com' || hostname === 'www.luxuryperformance.com';
}

let memoryChoice: AnalyticsConsent | null = null;

export function readAnalyticsConsent(): AnalyticsConsent | null {
  if (typeof window === 'undefined') return null;
  if (memoryChoice) return memoryChoice;
  try {
    const value = window.localStorage.getItem(consentStorageKey);
    return value === 'accepted' || value === 'rejected' ? value : null;
  } catch {
    return null;
  }
}

export function saveAnalyticsConsent(choice: AnalyticsConsent) {
  try {
    window.localStorage.setItem(consentStorageKey, choice);
    memoryChoice = null;
  } catch {
    // Respect the choice for this page when the browser blocks persistent storage.
    memoryChoice = choice;
  }
}

export function clearAnalyticsCookies() {
  const parentDomain = 'luxuryperformance.com';
  const domains = [''];
  const hostname = window.location.hostname;
  if (hostname === parentDomain || hostname.endsWith(`.${parentDomain}`)) {
    domains.push(`; Domain=${parentDomain}`);
  }

  try {
    for (const item of document.cookie.split(';')) {
      const name = item.split('=')[0].trim();
      if (!/^(_ga(?:_.+)?|_gid|_gat(?:_.+)?|_gcl_au)$/.test(name)) continue;
      for (const domain of domains) {
        document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
      }
    }
  } catch {
    // Browsers can block access to cookies even when the form is available.
  }
}
