# ●Credits

- **UI**:smartHR UI(https://smarthr.design/)
- **画像(favicon)**:ICOON MONO(https://icooon-mono.com/)(一部改変)


# ●技術仕様

1. **技術スタック**: React 19 / TypeScript 5.6 / CRA、UIはSmartHR UI v99、状態管理はJotai + Context、ルーティングはreact-router v7、HTTPはAxios。
2. **認証**: Firebase Auth(`signInWithRedirect`)。IDトークンを `Authorization: Bearer` で送信し、Cookie非依存のためCSRFトークンは不要。
3. **Axios共通処理**: 全リクエストに最新トークンを付与。`SESSION_TIMEOUT` / `ADMIN_MFA_REQUIRED` / `REAUTH_REQUIRED` / 503(メンテナンス)を共通ハンドラで画面へ通知。
4. **無操作ログアウト**: 最終操作時刻との差を定期確認する方式で、スリープ中やタブ非アクティブでも正しく判定。
5. **主要機能**: 商品検索・詳細・出品、購入、メッセージ・通知、マイページ、ランキング、AI説明文生成・質問、動画の見どころ切り出し、相場の価格分布。
6. **出品フォーム**: 商品名の禁止対象チェックを入力中に実行。未保存のまま離脱しようとすると警告(`useBlocker`)。
7. **管理者サイト**: ユーザー・ログ・権限・お知らせ・メンテナンス・翻訳設定。重要操作のたびにパスワード再入力(`ReauthDialog`)を要求。
8. **管理者の取引制限**: 管理者には出品・いいね・購入ボタンを非表示にし、URL直打ちも遮断(サーバー側と二重防御)。
9. **多言語**: 日本語文字列をキーにした `t()`。DeepL翻訳を25msデバウンスでバッチ取得し、`rules_version` つきでlocalStorageにキャッシュ。
10. **自動翻訳しないページ**: 規約・商品詳細の一部は手動翻訳を使用。管理者サイトは翻訳対象外。
11. **デプロイ**: Vercel。