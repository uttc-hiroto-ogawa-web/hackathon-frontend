/**
 * 自動翻訳を禁止するページのパターンの判定。バックエンドの translate/rules.go の MatchPage と同じ規則。
 *   「/terms」(完全一致)・「/products/:id」(:名前 は1区間なら何でも)・「/terms/*」(末尾の * は配下すべて)
 * 実際に翻訳を止めるのはサーバー(DeepLを呼ばない)。ここでは、
 * 「そのページでは、自動翻訳の結果を表示しない」ために、画面側でも同じ判定をする。
 */
export const normalizePath = (path: string): string => {
  let p = path;
  const i = p.search(/[?#]/);
  if (i >= 0) p = p.slice(0, i);
  if (p === "" || !p.startsWith("/")) return "/";
  if (p.length > 1) {
    p = p.replace(/\/+$/, "");
    if (p === "") p = "/";
  }
  return p;
};

export const matchPage = (pattern: string, path: string): boolean => {
  const target = normalizePath(path);
  if (pattern === "/") return target === "/";
  const ps = pattern.slice(1).split("/");
  const xs = target.slice(1).split("/");
  for (let i = 0; i < ps.length; i++) {
    const seg = ps[i];
    if (seg === "*") return xs.length >= i;
    if (i >= xs.length) return false;
    if (seg.startsWith(":")) continue;
    if (seg !== xs[i]) return false;
  }
  return xs.length === ps.length;
};
