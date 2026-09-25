export const formatPrice = (price: number): string =>
  new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
  }).format(price);

export const formatDate = (isoString: string): string =>
  new Intl.DateTimeFormat('ja-JP', { dateStyle: 'medium' }).format(
    new Date(isoString),
  );

export const formatDateTime = (isoString: string): string =>
  new Intl.DateTimeFormat('ja-JP', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(isoString));
