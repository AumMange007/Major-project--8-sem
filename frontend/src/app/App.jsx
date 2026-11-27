import { Route, Routes } from "react-router-dom";
import GuestRoute from "../features/auth/GuestRoute.jsx";
import ProtectedRoute from "../features/auth/ProtectedRoute.jsx";
import AuthLayout from "../layouts/AuthLayout.jsx";
import MainLayout from "../layouts/MainLayout.jsx";
import AdminDashboardPage from "../pages/AdminDashboardPage.jsx";
import AdminListingsPage from "../pages/AdminListingsPage.jsx";
import AdminLoginPage from "../pages/AdminLoginPage.jsx";
import AdminUsersPage from "../pages/AdminUsersPage.jsx";
import BrowsePage from "../pages/BrowsePage.jsx";
import DashboardPage from "../pages/DashboardPage.jsx";
import EditListingPage from "../pages/EditListingPage.jsx";
import HomePage from "../pages/HomePage.jsx";
import ListingDetailPage from "../pages/ListingDetailPage.jsx";
import LoginPage from "../pages/LoginPage.jsx";
import MyListingsPage from "../pages/MyListingsPage.jsx";
import NotFoundPage from "../pages/NotFoundPage.jsx";
import PostAdPage from "../pages/PostAdPage.jsx";
import RegisterPage from "../pages/RegisterPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Public marketplace routes */}
        <Route index element={<HomePage />} />
        <Route path="browse" element={<BrowsePage />} />

        {/* Authenticated users only */}
        <Route element={<ProtectedRoute />}>
          <Route path="listings/:id" element={<ListingDetailPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="post" element={<PostAdPage />} />
          <Route path="my-listings" element={<MyListingsPage />} />
          <Route path="my-listings/:id/edit" element={<EditListingPage />} />
        </Route>

        {/* Administrators only */}
        <Route
          element={<ProtectedRoute role="admin" redirectTo="/admin/login" />}
        >
          <Route path="admin" element={<AdminDashboardPage />} />
          <Route path="admin/listings" element={<AdminListingsPage />} />
          <Route path="admin/users" element={<AdminUsersPage />} />
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Authentication pages */}
      <Route element={<AuthLayout />}>
        <Route element={<GuestRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        <Route path="admin/login" element={<AdminLoginPage />} />
      </Route>
    </Routes>
  );
}
