import { FC, ReactElement } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ResponseMessage } from "smarthr-ui";
import { useAuth } from "./hooks/useAuth";
import { useLikeSync } from "./hooks/useProducts";
import { Header } from "./components/common/Header";
import { Footer } from "./components/common/Footer";
import { Loading } from "./components/common/Loading";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";
import ProductPage from "./pages/ProductPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import SellPage from "./pages/SellPage";
import PurchasePage from "./pages/PurchasePage";
import MessagesPage from "./pages/MessagesPage";
import MyPage from "./pages/MyPage";
import "./App.css";

/** ログイン済み(アプリ登録済み)のユーザーだけが見られるページ */
const PrivateRoute: FC<{ children: ReactElement }> = ({ children }) => {
  const { currentUser, needsRegistration, isLoading } = useAuth();
  if (isLoading) return <Loading fullScreen />;
  if (currentUser) return children;
  return <Navigate to={needsRegistration ? "/signup" : "/login"} replace />;
};

const App: FC = () => {
  const { authError } = useAuth();
  // いいね状態の同期はアプリ全体で1回だけ行う
  useLikeSync();

  return (
    <div className="app">
      <Header />
      <main className="app-main">
        {authError && (
          <ResponseMessage status="warning" role="alert">
            {authError}
          </ResponseMessage>
        )}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/products" element={<ProductPage />} />
          <Route path="/products/:productId" element={<ProductDetailPage />} />
          <Route path="/sell" element={<PrivateRoute><SellPage /></PrivateRoute>} />
          <Route
            path="/purchase/:productId"
            element={<PrivateRoute><PurchasePage /></PrivateRoute>}
          />
          <Route path="/messages" element={<PrivateRoute><MessagesPage /></PrivateRoute>} />
          <Route
            path="/messages/:partnerId"
            element={<PrivateRoute><MessagesPage /></PrivateRoute>}
          />
          <Route path="/mypage" element={<PrivateRoute><MyPage /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default App;
