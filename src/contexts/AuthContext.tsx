import {
  FC,
  ReactNode,
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { FirebaseError } from "firebase/app";
import {
  AuthCredential,
  EmailAuthProvider,
  GoogleAuthProvider,
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  getRedirectResult,
  linkWithCredential,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithRedirect,
  signOut,
  updatePassword,
} from "firebase/auth";
import { firebaseAuth } from "../firebase";
import {
  getApiErrorCode,
  getApiErrorMessage,
  getApiErrorStatus,
  setSessionTimeoutHandler,
} from "../api/client";
import {
  fetchMe,
  loginUser,
  registerUser,
  uploadAvatar,
  sendHeartbeat,
} from "../api/userApi";
import type { RegisterUserPayload, User } from "../types/user";

// ---- 自動ログアウト(無操作)の設定 ----
// 環境変数が未設定/不正でも NaN にならないよう、必ず既定値(30分)へフォールバックする。
// (NaN のままだと setTimeout(…, NaN) が即時発火し、ログイン直後に勝手にログアウトされる)
const configuredMinutes = Number(process.env.REACT_APP_AUTO_LOGOUT_MINUTES);
const AUTO_LOGOUT_MS =
  (Number.isFinite(configuredMinutes) && configuredMinutes > 0
    ? configuredMinutes
    : 30) *
  60 *
  1000;
// サーバーの最終アクティブ時刻を延長する間隔(タイムアウトより十分短くする)
const HEARTBEAT_INTERVAL_MS = Math.min(5 * 60 * 1000, AUTO_LOGOUT_MS / 3);
const ACTIVITY_WRITE_INTERVAL_MS = 10 * 1000;
const ACTIVITY_KEY = "flea.lastActiveAt";

const readLastActive = (): number | null => {
  try {
    const raw = window.localStorage.getItem(ACTIVITY_KEY);
    return raw ? Number(raw) : null;
  } catch {
    return null;
  }
};

const writeLastActive = (): void => {
  try {
    window.localStorage.setItem(ACTIVITY_KEY, String(Date.now()));
  } catch {
    /* プライベートモード等では保存できないが、動作には影響しない */
  }
};

const isIdleExpired = (): boolean => {
  const last = readLastActive();
  return last !== null && Date.now() - last > AUTO_LOGOUT_MS;
};

const IDLE_MESSAGE = "一定時間操作がなかったため、自動的にログアウトしました。";

/** Firebase Auth のエラーコードを画面向けメッセージにする。ユーザーが自分で閉じた場合は null */
export const describeAuthError = (error: unknown): string | null => {
  const code = (error as { code?: string })?.code;
  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
    case "auth/user-cancelled":
      return null;
    case "auth/account-exists-with-different-credential":
      return "このメールアドレスは別のログイン方法で登録されています。以前使った方法でログインしてください。";
    case "auth/email-already-in-use":
      return "このメールアドレスは既に登録されています。";
    case "auth/credential-already-in-use":
    case "auth/provider-already-linked":
      return "このアカウントは既に別のアカウントと連携されています。";
    case "auth/requires-recent-login":
      return "セキュリティのため、一度ログアウトして、もう一度ログインしてからお試しください。";
    case "auth/weak-password":
      return "パスワードが短すぎます。";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-email":
      return "メールアドレスまたはパスワードが正しくありません。";
    case "auth/too-many-requests":
      return "試行回数が多すぎます。しばらくしてからお試しください。";
    case "auth/network-request-failed":
      return "ネットワークに接続できません。通信環境をご確認ください。";
    case "auth/unauthorized-domain":
      return "このドメインはFirebaseの承認済みドメインに登録されていません(管理者の設定が必要です)。";
    case "auth/operation-not-allowed":
      return "このログイン方法はFirebaseで有効化されていません(管理者の設定が必要です)。";
    default:
      return "認証に失敗しました。時間をおいて再度お試しください。";
  }
};

export type AuthContextValue = {
  /** アプリDBに登録済みのプロフィール。未ログイン/未登録なら null */
  currentUser: User | null;
  firebaseUser: FirebaseUser | null;
  /** Firebaseにはサインイン済みだが、アプリDBに未登録(=新規登録が必要)な状態 */
  needsRegistration: boolean;
  isLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  login: (email: string, password: string) => Promise<void>;
  /**
   * Firebaseアカウントを作成してサインインする。続けて registerProfile を呼ぶこと。
   * 同じメールアドレスのFirebaseアカウントが既にある場合は、入力されたパスワードでサインインを試みる
   * (以前に登録を途中でやめた場合など、プロフィール未登録のアカウントを続きから登録できるようにするため)。
   * パスワードが違うなら auth/email-already-in-use で失敗する。
   */
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  /** Firebaseにメール/パスワード認証が設定されていない状態(Googleだけで作られたアカウントなど) */
  needsPassword: boolean;
  /**
   * ログイン中のアカウントにパスワードを設定する(Google認証のアカウントに、メール/パスワード認証を追加する)。
   * 既に設定済みなら、新しいパスワードに変更する。
   */
  setPassword: (password: string) => Promise<void>;
  /**
   * Googleでログインしようとしたが、同じメールアドレスのメール/パスワードのアカウントが既にある場合の、連携待ち状態。
   * パスワードで本人確認ができたらGoogleを連携する(completeLinkWithPassword)。
   */
  pendingLink: { email: string } | null;
  completeLinkWithPassword: (password: string) => Promise<void>;
  cancelPendingLink: () => void;
  /** プロフィール(ユーザー名・住所など)をアプリDBに登録する */
  registerProfile: (payload: RegisterUserPayload, avatar?: File | null) => Promise<User>;
  /** マイページでの更新結果(プロフィール・画像)を反映する */
  updateCurrentUser: (user: User) => void;
  /** サーバーからプロフィールを取り直す(登録失敗後の状態復旧用) */
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

// リダイレクトでサインインして戻ってきた結果は、アプリ全体で1回だけ取得する。
// (React.StrictModeのeffect二重実行や再マウントで複数回呼んでも、結果が失われないようPromiseを共有する)
let redirectResultPromise: ReturnType<typeof getRedirectResult> | null = null;
const consumeRedirectResult = () => {
  if (!redirectResultPromise) {
    redirectResultPromise = getRedirectResult(firebaseAuth);
  }
  return redirectResultPromise;
};

const hasPasswordProvider = (user: FirebaseUser | null): boolean =>
  Boolean(user?.providerData.some((p) => p.providerId === EmailAuthProvider.PROVIDER_ID));

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [hasPassword, setHasPassword] = useState(false);
  // 連携待ちのGoogle認証情報。画面には出さず、メモリ上にだけ保持する(リロードで消える)。
  const [pendingLinkState, setPendingLinkState] = useState<{
    email: string;
    credential: AuthCredential;
  } | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [needsRegistration, setNeedsRegistration] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // 「今のサインインは、ユーザーが今ログイン操作をした結果か(=true)、保存済みセッションの復元か(=false)」
  const freshSignInRef = useRef(false);
  // メール新規登録中は、Firebaseアカウント作成直後の自動確認をスキップする(登録処理と競合させないため)
  const registeringRef = useRef(false);

  const forceLogout = useCallback(async (message: string | null) => {
    try {
      await signOut(firebaseAuth);
    } finally {
      setCurrentUser(null);
      setNeedsRegistration(false);
      setAuthError(message);
    }
  }, []);

  /**
   * サインイン済みFirebaseユーザーに対応するアプリ側プロフィールを確定させる。
   * fresh=true: ログイン直後 → POST /users/login (最終ログイン時刻を更新)
   * fresh=false: セッション復元 → GET /users/me (無操作超過なら拒否される)
   */
  const bootstrap = useCallback(
    async (fresh: boolean) => {
      try {
        if (!fresh && isIdleExpired()) {
          await forceLogout(IDLE_MESSAGE);
          return;
        }
        const profile = fresh ? await loginUser() : await fetchMe();
        writeLastActive();
        setCurrentUser(profile);
        setNeedsRegistration(false);
      } catch (error) {
        const code = getApiErrorCode(error);
        if (code === "USER_NOT_REGISTERED") {
          // Googleで初めてログインした場合など。新規登録画面へ誘導する。
          setCurrentUser(null);
          setNeedsRegistration(true);
        } else if (code === "SESSION_TIMEOUT") {
          await forceLogout(IDLE_MESSAGE);
        } else if (getApiErrorStatus(error) === 401) {
          console.error("IDトークンがサーバーに拒否されました", error);
          await forceLogout(
            "認証に失敗しました。サーバーのFIREBASE_PROJECT_IDとフロントのプロジェクト設定が一致しているかご確認ください。",
          );
        } else {
          console.error("ユーザー情報の取得に失敗しました", error);
          setCurrentUser(null);
          setNeedsRegistration(false);
          setAuthError(
            getApiErrorMessage(
              error,
              "ユーザー情報の取得に失敗しました。時間をおいて再度お試しください。",
            ),
          );
        }
      } finally {
        setIsLoading(false);
      }
    },
    [forceLogout],
  );

  // 認証状態の監視。リダイレクト認証の結果を先に取り込んでから購読を始める。
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    const init = async () => {
      try {
        const result = await consumeRedirectResult();
        if (result?.user) {
          freshSignInRef.current = true;
        }
      } catch (error) {
        console.error("リダイレクト認証の結果取得に失敗しました", error);
        const credential =
          (error as { code?: string })?.code === "auth/account-exists-with-different-credential"
            ? GoogleAuthProvider.credentialFromError(error as FirebaseError)
            : null;
        const email = (error as { customData?: { email?: string } })?.customData?.email;
        if (credential && email) {
          // 同じメールアドレスのメール/パスワードのアカウントが既にある。パスワードで本人確認して連携する。
          setPendingLinkState({ email, credential });
        } else {
          setAuthError(describeAuthError(error));
        }
      }
      if (cancelled) return;

      unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
        setFirebaseUser(user);
        setHasPassword(hasPasswordProvider(user));
        if (!user) {
          registeringRef.current = false;
          setCurrentUser(null);
          setNeedsRegistration(false);
          setIsLoading(false);
          return;
        }
        if (registeringRef.current) {
          return;
        }
        const fresh = freshSignInRef.current;
        freshSignInRef.current = false;
        void bootstrap(fresh);
      });
    };

    void init();
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [bootstrap]);

  // サーバーから「無操作で失効」と返されたら、ログアウトして理由を表示する。
  useEffect(() => {
    setSessionTimeoutHandler(() => void forceLogout(IDLE_MESSAGE));
    return () => setSessionTimeoutHandler(null);
  }, [forceLogout]);

  // 無操作での自動ログアウト + サーバー側の最終アクティブ時刻の延長(ハートビート)。
  // setTimeoutではなく「最終操作時刻との差」を定期確認する(PCスリープ中やタブ非アクティブ中でも正しく判定できる)。
  useEffect(() => {
    if (!currentUser) {
      return;
    }
    let lastWrite = 0;
    let lastHeartbeat = Date.now();

    const onActivity = () => {
      const now = Date.now();
      if (now - lastWrite > ACTIVITY_WRITE_INTERVAL_MS) {
        lastWrite = now;
        writeLastActive();
      }
      if (now - lastHeartbeat > HEARTBEAT_INTERVAL_MS) {
        lastHeartbeat = now;
        sendHeartbeat().catch(() => undefined);
      }
    };
    const checkIdle = () => {
      if (isIdleExpired()) {
        void forceLogout(IDLE_MESSAGE);
      }
    };

    const events: Array<keyof WindowEventMap> = [
      "mousemove",
      "keydown",
      "click",
      "scroll",
      "touchstart",
    ];
    events.forEach((name) => window.addEventListener(name, onActivity, { passive: true }));
    document.addEventListener("visibilitychange", checkIdle);
    const intervalId = window.setInterval(checkIdle, 30 * 1000);

    return () => {
      events.forEach((name) => window.removeEventListener(name, onActivity));
      document.removeEventListener("visibilitychange", checkIdle);
      window.clearInterval(intervalId);
    };
  }, [currentUser, forceLogout]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const login = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    freshSignInRef.current = true;
    try {
      await signInWithEmailAndPassword(firebaseAuth, email, password);
    } catch (error) {
      freshSignInRef.current = false;
      throw error;
    }
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    registeringRef.current = true;
    try {
      await createUserWithEmailAndPassword(firebaseAuth, email, password);
    } catch (error) {
      if ((error as { code?: string })?.code === "auth/email-already-in-use") {
        try {
          // Firebaseにアカウントがある。「アカウントがあるか」の最終判断はプロフィール登録の有無
          // (registerProfile)で行うため、まず本人であること(パスワード一致)を確認してサインインする。
          await signInWithEmailAndPassword(firebaseAuth, email, password);
          return;
        } catch {
          // パスワードが違う場合は、元の「既に使われているメールアドレス」エラーを返す
        }
      }
      registeringRef.current = false;
      throw error;
    }
  }, []);

  const updateCurrentUser = useCallback((user: User) => setCurrentUser(user), []);

  const registerProfile = useCallback(async (payload: RegisterUserPayload, avatar?: File | null) => {
    registeringRef.current = true;
    let profile: User;
    try {
      profile = await registerUser(payload);
    } catch (error) {
      if (getApiErrorCode(error) !== "USER_ALREADY_REGISTERED") {
        throw error;
      }
      // プロフィールは登録済み(二重送信や、以前の登録が成功していた場合)。エラーにせず、
      // 登録済みのプロフィールでそのままログインした状態にする。
      profile = await loginUser();
    }
    // 任意のプロフィール画像。失敗しても登録は成立させる(マイページから再度登録できる)
    if (avatar) {
      try {
        profile = await uploadAvatar(avatar);
      } catch (error) {
        console.error("プロフィール画像の登録に失敗しました", error);
      }
    }
    writeLastActive();
    setCurrentUser(profile);
    setNeedsRegistration(false);
    registeringRef.current = false;
    return profile;
  }, []);

  const refreshProfile = useCallback(async () => {
    registeringRef.current = false;
    if (firebaseAuth.currentUser) {
      await bootstrap(true);
    }
  }, [bootstrap]);

  // Google は signInWithRedirect(画面遷移型)。ページが一度離れるため、この関数の完了は待たない。
  // 戻ってきた後の処理は上の useEffect(getRedirectResult → onAuthStateChanged)が引き継ぐ。
  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithRedirect(firebaseAuth, provider);
  }, []);

  const setPassword = useCallback(async (password: string) => {
    const user = firebaseAuth.currentUser;
    if (!user || !user.email) {
      throw new Error("not signed in");
    }
    if (hasPasswordProvider(user)) {
      await updatePassword(user, password);
    } else {
      await linkWithCredential(user, EmailAuthProvider.credential(user.email, password));
    }
    await user.reload();
    // サーバー(Register API)は、IDトークンの firebase.identities でパスワード設定済みかを判定する。
    // 古いトークンのままだと未設定と判定されるため、必ずトークンを取り直す。
    await user.getIdToken(true);
    setHasPassword(hasPasswordProvider(user));
  }, []);

  const completeLinkWithPassword = useCallback(
    async (password: string) => {
      if (!pendingLinkState) {
        throw new Error("no pending link");
      }
      const { email, credential } = pendingLinkState;
      setAuthError(null);

      // 1) パスワードで本人確認(既存のメール/パスワードのアカウントにサインイン)
      freshSignInRef.current = true;
      let user: FirebaseUser;
      try {
        user = (await signInWithEmailAndPassword(firebaseAuth, email, password)).user;
      } catch (error) {
        freshSignInRef.current = false;
        throw error;
      }

      // 2) そのアカウントにGoogleを連携する(次回からGoogleでも同じアカウントにログインできる)
      try {
        await linkWithCredential(user, credential);
      } catch (error) {
        console.error("Googleアカウントの連携に失敗しました", error);
        setAuthError(
          "Googleアカウントの連携に失敗しました。メールアドレスとパスワードでのログインは完了しています。",
        );
      }
      setPendingLinkState(null);
    },
    [pendingLinkState],
  );

  const cancelPendingLink = useCallback(() => setPendingLinkState(null), []);

  const logout = useCallback(async () => {
    await forceLogout(null);
  }, [forceLogout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      firebaseUser,
      needsRegistration,
      isLoading,
      authError,
      clearAuthError,
      login,
      signUpWithEmail,
      loginWithGoogle,
      needsPassword: firebaseUser !== null && !hasPassword,
      setPassword,
      pendingLink: pendingLinkState ? { email: pendingLinkState.email } : null,
      completeLinkWithPassword,
      cancelPendingLink,
      registerProfile,
      updateCurrentUser,
      refreshProfile,
      logout,
    }),
    [
      currentUser,
      firebaseUser,
      needsRegistration,
      isLoading,
      authError,
      clearAuthError,
      login,
      signUpWithEmail,
      loginWithGoogle,
      hasPassword,
      setPassword,
      pendingLinkState,
      completeLinkWithPassword,
      cancelPendingLink,
      registerProfile,
      updateCurrentUser,
      refreshProfile,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
