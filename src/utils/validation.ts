const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (email: string): boolean => EMAIL_REGEX.test(email);

export const isValidPassword = (password: string): boolean => password.length >= 8;

export const isValidPrice = (price: number): boolean =>
  Number.isFinite(price) && price > 0;

/**
 * XSS対策の補助関数。
 * 画面表示はReactの標準エスケープに任せることを基本方針とするが、
 * URLやalt属性などReactのエスケープが効かない箇所へ値を埋め込む場合のために用意する。
 */
export const sanitizeText = (value: string): string =>
  value.replace(/[<>&"']/g, (char) => {
    const escapeMap: Record<string, string> = {
      '<': '&lt;',
      '>': '&gt;',
      '&': '&amp;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return escapeMap[char] ?? char;
  });
