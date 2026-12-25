// Country → currency mapping. Base menu prices are stored in USD.
// Rates are standard reference values; anything unknown defaults to USD ($).
export const COUNTRY_CURRENCIES = [
  { code: 'DEFAULT', country: 'Default (USD)', flag: '🌐', currency: 'USD', symbol: '$', rate: 1, decimals: 2 },
  { code: 'IN', country: 'India', flag: '🇮🇳', currency: 'INR', symbol: '₹', rate: 84, decimals: 0 },
  { code: 'US', country: 'United States', flag: '🇺🇸', currency: 'USD', symbol: '$', rate: 1, decimals: 2 },
  { code: 'GB', country: 'United Kingdom', flag: '🇬🇧', currency: 'GBP', symbol: '£', rate: 0.79, decimals: 2 },
  { code: 'EU', country: 'Italy / Europe', flag: '🇪🇺', currency: 'EUR', symbol: '€', rate: 0.92, decimals: 2 },
  { code: 'JP', country: 'Japan', flag: '🇯🇵', currency: 'JPY', symbol: '¥', rate: 152, decimals: 0 },
  { code: 'CN', country: 'China', flag: '🇨🇳', currency: 'CNY', symbol: '¥', rate: 7.25, decimals: 2 },
  { code: 'MX', country: 'Mexico', flag: '🇲🇽', currency: 'MXN', symbol: 'MX$', rate: 19.8, decimals: 0 },
  { code: 'CA', country: 'Canada', flag: '🇨🇦', currency: 'CAD', symbol: 'CA$', rate: 1.38, decimals: 2 },
  { code: 'AU', country: 'Australia', flag: '🇦🇺', currency: 'AUD', symbol: 'A$', rate: 1.52, decimals: 2 },
  { code: 'SG', country: 'Singapore', flag: '🇸🇬', currency: 'SGD', symbol: 'S$', rate: 1.34, decimals: 2 },
  { code: 'AE', country: 'UAE', flag: '🇦🇪', currency: 'AED', symbol: 'AED ', rate: 3.67, decimals: 2 },
];

export const DEFAULT_COUNTRY = COUNTRY_CURRENCIES[0];

const STORAGE_KEY = 'global_flavors_country_v1';

export function getSavedCountryCode() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && COUNTRY_CURRENCIES.some((c) => c.code === saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'DEFAULT';
}

export function saveCountryCode(code) {
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // ignore storage errors
  }
}

export function getCountryConfig(code) {
  return COUNTRY_CURRENCIES.find((c) => c.code === code) || DEFAULT_COUNTRY;
}

export function formatMoney(amountUsd, countryCode = 'DEFAULT') {
  const cfg = getCountryConfig(countryCode);
  const converted = Number(amountUsd || 0) * cfg.rate;
  try {
    return new Intl.NumberFormat(cfg.code === 'IN' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency: cfg.currency,
      minimumFractionDigits: cfg.decimals,
      maximumFractionDigits: cfg.decimals,
    }).format(converted);
  } catch {
    return `${cfg.symbol}${converted.toFixed(cfg.decimals)}`;
  }
}
