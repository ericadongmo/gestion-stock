export const getCurrency = () => {
  const storedSettings = localStorage.getItem('appSettings');
  if (storedSettings) {
    const settings = JSON.parse(storedSettings);
    return settings.currency || 'FCFA';
  }
  return 'FCFA';
};

export const formatCurrency = (amount) => {
  const currency = getCurrency();
  return `${amount.toLocaleString('fr-FR')} ${currency}`;
};

export const getCurrencySymbol = () => {
  return getCurrency();
};
