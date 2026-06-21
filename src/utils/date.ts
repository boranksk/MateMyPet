export const calculateAge = (dob: string | null): { years: number; months: number } => {
  if (!dob) return { years: 0, months: 0 };
  const birth = new Date(dob);
  const now = new Date();
  const months =
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  return { years: Math.floor(months / 12), months: months % 12 };
};

export const formatAge = (dob: string | null, t: (key: string) => string): string => {
  const { years, months } = calculateAge(dob);
  if (years === 0) return `${months} ${t('discover.monthsOld')}`;
  return `${years} ${t('discover.yearsOld')}`;
};

export const formatMessageTime = (isoDate: string): string => {
  const date = new Date(isoDate);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const formatMessageDate = (isoDate: string, t: (key: string) => string): string => {
  const date = new Date(isoDate);
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === now.toDateString()) return t('chat.today');
  if (date.toDateString() === yesterday.toDateString()) return t('chat.yesterday');
  return date.toLocaleDateString();
};

export const isSameDay = (a: string, b: string): boolean =>
  new Date(a).toDateString() === new Date(b).toDateString();

export const formatDate = (isoDate: string, language: string): string => {
  const date = new Date(isoDate);
  return date.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};
