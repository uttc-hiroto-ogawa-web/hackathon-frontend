import { atom } from "jotai";

/** サイト全体が混み合っている・利用できない(503)ときに true。サイト独自の503画面を全画面で表示する */
export const serviceUnavailableAtom = atom<boolean>(false);

/** メンテナンスモード中なら、その案内文。メンテナンスでなければ null */
export const maintenanceAtom = atom<{ message: string } | null>(null);
