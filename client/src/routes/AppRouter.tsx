/**
 * AppRouter.tsx — Application Route Configuration
 *
 * Defines public, authenticated and admin-only routes.
 * Uses nested layouts and route guards to keep navigation organized.
 */


import { createBrowserRouter, RouterProvider } from "react-router-dom";

import { AuthLayout } from "@/components/layout/AuthLayout";
import { MainLayout } from "@/components/layout/MainLayout";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { PublicRoute } from "@/components/layout/PublicRoute";

import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { EventsPage } from "@/pages/EventsPage";
import { MyBookingsPage } from "@/pages/MyBookingsPage";
import { AdminPage } from "@/pages/AdminPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

import { ROUTES } from "@/routes/route-paths";

const router = createBrowserRouter([
  {
    path: ROUTES.HOME,
    element: <HomePage />,
  },

  // Public routes
  {
    element: <PublicRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.LOGIN,
            element: <LoginPage />,
          },
          {
            path: ROUTES.REGISTER,
            element: <RegisterPage />,
          },
        ],
      },
    ],
  },

  // Authenticated routes
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <MainLayout />,
        children: [
          {
            path: ROUTES.EVENTS,
            element: <EventsPage />,
          },
          {
            path: ROUTES.BOOKINGS,
            element: <MyBookingsPage />,
          },
        ],
      },
    ],
  },

  // Admin-only routes
  {
    element: <ProtectedRoute allowedRoles={["ADMIN"]} />,
    children: [
      {
        element: <MainLayout />,
        children: [
          {
            path: ROUTES.ADMIN,
            element: <AdminPage />,
          },
        ],
      },
    ],
  },

  // Fallback
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
