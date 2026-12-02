import { FC, ReactElement, useEffect } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ResponseMessage, Stack, Text } from "smarthr-ui";
import { useAtom, useAtomValue } from "jotai";
import { setServiceUnavailableHandler } from "./api/client";
import { maintenanceAtom, serviceUnavailableAtom } from "./store/systemAtoms";
import { MaintenancePage } from "./components/common/MaintenancePage";
import { useMaintenanceSync } from "./hooks/useMaintenance";
import { AdminLayout } from "./components/admin/AdminLayout";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminUserDetailPage from "./pages/admin/AdminUserDetailPage";
import AdminLogsPage from "./pages/admin/AdminLogsPage";
import AdminRolesPage from "./pages/admin/AdminRolesPage";
import AdminNoticesPage from "./pages/admin/AdminNoticesPage";
import AdminMaintenancePage from "./pages/admin/AdminMaintenancePage";
import AdminTranslationPage from "./pages/admin/AdminTranslationPage";
import { ServiceUnavailable } from "./components/common/ServiceUnavailable";
import { useAuth } from "./hooks/useAuth";
import { useLikeSync } from "./hooks/useProducts";
import { useNotificationSync } from "./hooks/useNotifications";
import { Header } from "./components/common/Header";
import { Footer } from "./components/common/Footer";
import { Loading } from "./components/common/Loading";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";
import SetPasswordPage from "./pages/SetPasswordPage";
import ProductPage from "./pages/ProductPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import SellPage from "./pages/SellPage";
import PurchasePage from "./pages/PurchasePage";
import MessagesPage from "./pages/MessagesPage";
import MyPage from "./pages/MyPage";
import SellerPage from "./pages/SellerPage";
import RankingPage from "./pages/RankingPage";
import "./App.css";
import { t, tm } from "./i18n/t";
import { isAdminUser } from "./utils/role";
import { ScreenTitle } from "./components/common/ScreenTitle";

/** ログイン済み(アプリ登録済み)のユーザーだけが見られるページ */
const PrivateRoute: FC<{ children: ReactElement }> = ({ children }) => {
  const { currentUser, needsRegistration, isLoading } = useAuth();
  if (isLoading) return <Loading fullScreen />;
  if (currentUser) return children;
  return <Navigate to={needsRegistration ? "/signup" : "/login"} replace />;
};

/**
 * 出品・購入のページ。ログイン済みの一般ユーザーだけが見られる。
 * 管理者(管理運用者・管理閲覧者)は、出品・購入ができないので、アクセスさせない(サーバーも、毎回権限を確認して拒否する)。
 */
const TradeRoute: FC<{ children: ReactElement }> = ({ children }) => {
  const { currentUser, needsRegistration, isLoading } = useAuth();
  if (isLoading) return <Loading fullScreen />;
  if (!currentUser) return <Navigate to={needsRegistration ? "/signup" : "/login"} replace />;
  if (isAdminUser(currentUser)) {
    return (
      <Stack gap={1.5} className="narrow-page">
        <ScreenTitle>{t("利用できません")}</ScreenTitle>
        <Text>{t("管理者のアカウントでは、出品・購入・いいねはできません。")}</Text>
        <Link to="/products">{t("商品一覧へ戻る")}</Link>
      </Stack>
    );
  }
  return children;
};

/**
 * ログイン済みでパスワード未設定のユーザー(Googleだけで作られたアカウントなど)は、
 * パスワードを設定するまで、どのページでも設定画面へ誘導する。
 */
const PasswordGate: FC<{ children: ReactElement }> = ({ children }) => {
  const { currentUser, needsPassword, isLoading } = useAuth();
  const location = useLocation();
  if (!isLoading && currentUser && needsPassword && location.pathname !== "/set-password") {
    return <Navigate to="/set-password" replace />;
  }
  return children;
};

const App: FC = () => {
  const { authError } = useAuth();
  // いいね状態の同期はアプリ全体で1回だけ行う
  useLikeSync();
  // ヘッダーのマーク(未読メッセージ・売れた商品)の同期
  useNotificationSync();

  // メンテナンスモードの状態の同期(起動時・30秒ごと・APIが「メンテナンス中」と返したとき)
  useMaintenanceSync();
  const maintenance = useAtomValue(maintenanceAtom);
  const location = useLocation();
  const isAdminPath = location.pathname === "/admin" || location.pathname.startsWith("/admin/");

  // サイト全体の503(アクセス集中など)になったら、サイト独自の503画面を全画面で表示する。
  const [isUnavailable, setUnavailable] = useAtom(serviceUnavailableAtom);
  useEffect(() => {
    setServiceUnavailableHandler(() => setUnavailable(true));
    return () => setServiceUnavailableHandler(null);
  }, [setUnavailable]);

  if (isUnavailable) {
    return <ServiceUnavailable />;
  }

  // メンテナンス中は、一般の利用者には案内画面だけを表示する。管理画面(/admin)だけは、ログインして使える。
  if (maintenance && !isAdminPath) {
    return <MaintenancePage />;
  }

  return (
    <div className="app">
      <Header />
      <main className="app-main">
        {authError && (
          <ResponseMessage status="warning" role="alert">
            {tm(authError)}
          </ResponseMessage>
        )}
        <PasswordGate>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/set-password" element={<SetPasswordPage />} />
          <Route path="/products" element={<ProductPage />} />
          <Route path="/products/:productId" element={<ProductDetailPage />} />
          <Route path="/users/:userId" element={<SellerPage />} />
          <Route path="/rankings" element={<RankingPage />} />
          <Route path="/sell" element={<TradeRoute><SellPage /></TradeRoute>} />
          <Route
            path="/purchase/:productId"
            element={<TradeRoute><PurchasePage /></TradeRoute>}
          />
          <Route path="/messages" element={<PrivateRoute><MessagesPage /></PrivateRoute>} />
          <Route
            path="/messages/:partnerId"
            element={<PrivateRoute><MessagesPage /></PrivateRoute>}
          />
          <Route path="/mypage" element={<PrivateRoute><MyPage /></PrivateRoute>} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminUsersPage />} />
            <Route path="users/:userId" element={<AdminUserDetailPage />} />
            <Route path="logs" element={<AdminLogsPage />} />
            <Route path="notices" element={<AdminNoticesPage />} />
            <Route path="roles" element={<AdminRolesPage />} />
            <Route path="translation" element={<AdminTranslationPage />} />
            <Route path="maintenance" element={<AdminMaintenancePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </PasswordGate>
      </main>
      <Footer />
    </div>
  );
};

export default App;
