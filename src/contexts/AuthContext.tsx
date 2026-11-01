import {
  FC,
  ReactNode,
  createContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Auth,
  GoogleAuthProvider,
  OAuthProvider,
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { initializeApp } from "firebase/app";
import { getAnalytics, Analytics } from "firebase/analytics";
import type { User } from "../types/user";
import { fetchCurrentUser, registerUserProfile } from "../api/userApi";

/**
 * バックエンドの「未登録ユーザー」を判定する。
 * - 404: 従来想定していたケース
 * - 403 かつ code === "USER_NOT_PROVISIONED": 現在のバックエンドの実際の応答
 */
const isNotProvisionedError = (error: unknown): boolean => {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const response = (
    error as {
      response?: { status?: number; data?: { code?: string; error?: string } };
    }
  ).response;
  const status =
    response?.status ??
    (error as { status?: number }).status ??
    (error as { statusCode?: number }).statusCode;

  if (status === 404) return true;

  if (status === 403) {
    const code = response?.data?.code;
    const message = response?.data?.error ?? "";
    // codeが無い旧バックエンドにも対応するため、メッセージでも判定する
    return (
      code === "USER_NOT_PROVISIONED" || message.includes("not provisioned")
    );
  }
  return false;
};

const firebaseConfig = {
  apiKey: process.env.REACT_APP_API_KEY,
  authDomain: process.env.REACT_APP_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_PROJECT_ID,
  storageBucket: process.env.REACT_APP_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_APP_ID,
  measurementId: process.env.REACT_APP_MEASUREMENT_ID,
  baseURL: process.env.REACT_APP_API_BASE_URL,
};

const firebaseApp = initializeApp(firebaseConfig);

export const firebaseAuth: Auth = getAuth(firebaseApp);
export const firebaseAnalytics: Analytics = getAnalytics(firebaseApp);

// 一定期間操作がない場合に自動ログアウトするまでのミリ秒（30分）
const AUTO_LOGOUT_MS = Number(process.env.REACT_APP_AUTO_LOGOUT_MS) * 60 * 1000;
export type AuthContextValue = {
  currentUser: User | null;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithApple: () => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);

type AuthProviderProps = {
  children: ReactNode;
};

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        const idToken = await user.getIdToken();
        try {
          const profile = await fetchCurrentUser(idToken);
          setCurrentUser(profile);
        } catch (error) {
          if (isNotProvisionedError(error)) {
            // 変更: 判定関数
            // Google/Apple等で初めてサインインした場合など、
            // バックエンドにまだプロフィールが存在しないケース。
            try {
              const profile = await registerUserProfile(
                // 変更: トークンを渡し、戻り値を使う
                {
                  displayName:
                    user.displayName ??
                    user.email?.split("@")[0] ??
                    "未設定ユーザー",
                  email: user.email ?? "",
                },
                idToken,
              );
              setCurrentUser(profile);
            } catch (registerError) {
              console.error(
                "初回プロフィール登録に失敗しました",
                registerError,
              );
              setCurrentUser(null);
            }
          } else {
            console.error("ユーザー情報の取得に失敗しました", error);
            setCurrentUser(null);
          }
        }
      } else {
        setCurrentUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 一定期間操作がない場合に自動ログアウトする（セキュリティ要件対応）
  useEffect(() => {
    if (!firebaseUser) {
      return;
    }

    let timerId: ReturnType<typeof setTimeout>;

    const resetTimer = () => {
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        signOut(firebaseAuth);
      }, AUTO_LOGOUT_MS);
    };

    const activityEvents: Array<keyof WindowEventMap> = [
      "mousemove",
      "keydown",
      "click",
      "scroll",
    ];
    activityEvents.forEach((eventName) =>
      window.addEventListener(eventName, resetTimer),
    );
    resetTimer();

    return () => {
      clearTimeout(timerId);
      activityEvents.forEach((eventName) =>
        window.removeEventListener(eventName, resetTimer),
      );
    };
  }, [firebaseUser]);

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(firebaseAuth, email, password);
  };

  const signUp = async (email: string, password: string) => {
    await createUserWithEmailAndPassword(firebaseAuth, email, password);
  };

  // Googleアカウントでのポップアップ認証
  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(firebaseAuth, provider);
  };

  // Appleアカウントでのポップアップ認証
  const loginWithApple = async () => {
    const provider = new OAuthProvider("apple.com");
    // Apple側で email / name のスコープを要求しておく
    provider.addScope("email");
    provider.addScope("name");
    await signInWithPopup(firebaseAuth, provider);
  };

  const logout = async () => {
    await signOut(firebaseAuth);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      firebaseUser,
      isLoading,
      login,
      signUp,
      loginWithGoogle,
      loginWithApple,
      logout,
    }),
    [currentUser, firebaseUser, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
