import { atom } from 'jotai';

export const purchaseShippingAddressAtom = atom<string>('');
export const purchaseSubmittingAtom = atom<boolean>(false);
export const purchaseErrorAtom = atom<string | null>(null);
export const purchaseCompletedAtom = atom<boolean>(false);
