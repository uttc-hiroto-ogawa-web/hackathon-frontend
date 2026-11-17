/**
 * 出品が禁止されている物の代表的なキーワード(出品フォームでの即時表示用)。
 * バックエンドの backend/util/prohibited.go と同じ一覧。変更する場合は両方を揃えること。
 * ここはあくまで「入力中にすぐ知らせる」ための補助で、本当の判定(キーワード+AI審査)は
 * 出品時にサーバーで必ず行う。フロントの判定は迂回できるため、これだけに頼らない。
 */
const PROHIBITED_KEYWORDS: string[] = [
  // 薬物
  "覚醒剤", "覚せい剤", "大麻", "マリファナ", "麻薬", "コカイン", "ヘロイン", "mdma", "lsd",
  "脱法ハーブ", "危険ドラッグ", "違法薬物", "シャブ",
  // 武器・爆発物・危険物
  "拳銃", "実銃", "実弾", "銃弾", "爆弾", "爆薬", "火薬", "手榴弾", "サリン", "毒ガス", "青酸",
  // 人権侵害・違法コンテンツ
  "児童ポルノ", "児ポ", "盗撮", "盗聴器", "個人情報リスト", "名簿売買",
  // 偽造・不正
  "偽札", "偽造紙幣", "偽造パスポート", "偽造免許", "クレジットカード番号", "不正アクセス",
  // 人身・臓器
  "臓器売買", "人身売買",
];

/** 全角英数字を半角にし、小文字化し、空白と記号を取り除く(「大 麻」「拳.銃」のような回避を防ぐ) */
const normalizeForMatch = (s: string): string =>
  s
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .toLowerCase()
    .replace(/[\s!-\/:-@[-`{-~、。・「」『』（）【】〔〕…！？＿－―〜]/g, "");

const NORMALIZED = PROHIBITED_KEYWORDS.map(normalizeForMatch);

export const containsProhibitedKeyword = (text: string): boolean => {
  const normalized = normalizeForMatch(text);
  return NORMALIZED.some((kw) => kw !== "" && normalized.includes(kw));
};

/** 利用者に表示するメッセージ(バックエンドの PRODUCT_PROHIBITED と同じ文言) */
export const PROHIBITED_MESSAGE = "不適切な商品です。この商品は出品できません。";
