
import { lazy, Suspense, type ReactNode } from "react";
import { Routes, Route } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import AuthLayout from "./layouts/AuthLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import OrganizerRoute from "./components/OrganizerRoute";

const HomePage = lazy(() => import("./pages/HomePage"));
const EventsPage = lazy(() => import("./pages/EventsPage"));
const CategoriesPage = lazy(() => import("./pages/CategoriesPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const EventDetailsPage = lazy(() => import("./pages/EventDetailsPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));

const OrganizerEventsPage = lazy(
  () => import("./pages/dashboard/OrganizerEventsPage"),
);
const CreateEventPage = lazy(
  () => import("./pages/dashboard/CreateEventPage"),
);
const EditEventPage = lazy(
  () => import("./pages/dashboard/EditEventPage"),
);
const BookingsPage = lazy(
  () => import("./pages/dashboard/BookingsPage"),
);
const AdminOrganizerApplicationsPage = lazy(
  () => import("./pages/dashboard/AdminOrganizerApplicationsPage"),
);
const AdminCategoriesPage = lazy(
  () => import("./pages/dashboard/AdminCategoriesPage"),
);
const OrganizerAttendeesPage = lazy(
  () => import("./pages/dashboard/OrganizerAttendeesPage"),
);
const SettingsPage = lazy(
  () => import("./pages/dashboard/SettingsPage"),
);

function PageLoadingBoundary({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="container-width py-32 text-center" role="status">
          Loading page...
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route
          path="/"
          element={
            <PageLoadingBoundary>
              <HomePage />
            </PageLoadingBoundary>
          }
        />

        <Route
          path="/events"
          element={
            <PageLoadingBoundary>
              <EventsPage />
            </PageLoadingBoundary>
          }
        />

        <Route
          path="/categories"
          element={
            <PageLoadingBoundary>
              <CategoriesPage />
            </PageLoadingBoundary>
          }
        />

        <Route
          path="/contact"
          element={
            <PageLoadingBoundary>
              <ContactPage />
            </PageLoadingBoundary>
          }
        />

        <Route
          path="/events/:eventId"
          element={
            <PageLoadingBoundary>
              <EventDetailsPage />
            </PageLoadingBoundary>
          }
        />
      </Route>

      {/* Authentication routes */}
      <Route element={<AuthLayout />}>
        <Route
          path="/login"
          element={
            <PageLoadingBoundary>
              <LoginPage />
            </PageLoadingBoundary>
          }
        />

        <Route
          path="/register"
          element={
            <PageLoadingBoundary>
              <RegisterPage />
            </PageLoadingBoundary>
          }
        />
      </Route>

      {/* Dashboard routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route
            path="/dashboard"
            element={
              <PageLoadingBoundary>
                <DashboardPage />
              </PageLoadingBoundary>
            }
          />

          <Route
            path="/dashboard/events"
            element={
              <PageLoadingBoundary>
                <OrganizerEventsPage />
              </PageLoadingBoundary>
            }
          />

          <Route
            path="/dashboard/events/create"
            element={
              <PageLoadingBoundary>
                <CreateEventPage />
              </PageLoadingBoundary>
            }
          />

          <Route
            path="/dashboard/events/:eventId/edit"
            element={
              <PageLoadingBoundary>
                <EditEventPage />
              </PageLoadingBoundary>
            }
          />

          <Route
            path="/dashboard/bookings"
            element={
              <PageLoadingBoundary>
                <BookingsPage />
              </PageLoadingBoundary>
            }
          />

          <Route
            path="/dashboard/settings"
            element={
              <PageLoadingBoundary>
                <SettingsPage />
              </PageLoadingBoundary>
            }
          />

          <Route element={<OrganizerRoute />}>
            <Route
              path="/dashboard/attendees"
              element={
                <PageLoadingBoundary>
                  <OrganizerAttendeesPage />
                </PageLoadingBoundary>
              }
            />
          </Route>

          <Route element={<AdminRoute />}>
            <Route
              path="/dashboard/organizer-applications"
              element={
                <PageLoadingBoundary>
                  <AdminOrganizerApplicationsPage />
                </PageLoadingBoundary>
              }
            />

            <Route
              path="/dashboard/categories"
              element={
                <PageLoadingBoundary>
                  <AdminCategoriesPage />
                </PageLoadingBoundary>
              }
            />
          </Route>
        </Route>
      </Route>

      {/* 404 route */}
      <Route
        path="*"
        element={
          <div className="container-width py-32 text-center">
            <h1 className="text-4xl font-bold">404</h1>
            <p className="text-muted mt-3">
              Page not found.
            </p>
          </div>
        }
      />
    </Routes>
  );
}

export default App;
