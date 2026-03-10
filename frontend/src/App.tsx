import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AuthGoogleCallback from "./pages/auth/AuthGoogle";
import AuthFacebookCallback from "./pages/auth/AuthFacebook";
import LoginAdmin from "./pages/auth/LoginAdmin";
import ForgotPasswordAdmin from "./pages/auth/ForgotPasswordAdmin";
import NotFound from "./pages/NotFound";
import AdminLayout from "./pages/admin/AdminLayout";
import RequireAuth from "./components/RequireAuth";
import Dashboard from "./pages/admin/Dashboard";
import Users from "./pages/admin/Users";
import UserDetail from "./pages/admin/UserDetail";
import Posts from "./pages/admin/Posts";
import PostDetail from "./pages/admin/PostDetail";
import MenuManager from "./pages/admin/MenuManager";
import Categories from "./pages/admin/Categories";
import ActivityLog from "./pages/admin/ActivityLog";
import BannedKeyword from "./pages/admin/BannedKeyword";
import Articles from "./pages/admin/Articles";
import Comments from "./pages/admin/Comments";
import Home from "./pages/user/Home";
import ArticlesDetail from "./pages/user/ArticlesDetail";
import Notifications from "./pages/admin/Notifications";
import RolePermissionPage from "./pages/admin/RolePermission";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/loginAdmin" element={<LoginAdmin />} />
      <Route path="/forgot-password-admin" element={<ForgotPasswordAdmin />} />
      <Route path="/auth/google/callback" element={<AuthGoogleCallback />} />
      <Route
        path="/auth/facebook/callback"
        element={<AuthFacebookCallback />}
      />

      <Route path="/home" element={<Home />} />
      <Route path="/articles-detail" element={<ArticlesDetail />} />

      <Route
        path="/admin"
        element={
          <RequireAuth>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="users" element={<Users />} />
        <Route path="categories" element={<Categories />} />
        <Route path="bannedKeyword" element={<BannedKeyword />} />
        <Route path="articles" element={<Articles />} />
        <Route path="comments" element={<Comments />} />
        <Route path="users/:id" element={<UserDetail />} />
        <Route path="posts" element={<Posts />} />
        <Route path="posts/:id" element={<PostDetail />} />
        <Route path="menu" element={<MenuManager />} />
        <Route path="activity-logs" element={<ActivityLog />} />
        <Route path="rolePermissions" element={<RolePermissionPage/>} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App
