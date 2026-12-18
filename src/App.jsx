
import CompaniesPage from './pages/CompaniesPage';
import CompanyDetails from "./components/Company/Detail/CompanyDetails";
import AuthPage from './pages/Auth/AuthPage';
import BookingPage from './pages/Booking/BookingPage';
import MyBookingsPage from './pages/MyBookings/MyBookingsPage';
import HomePage from "./pages/Home/HomePage"

import { CompanyProvider } from './context/CompanyContext';
import { AuthProvider } from './context/AuthContext';

import { Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar/NavBar';

const App = () => {
  return (
    <AuthProvider>
      <CompanyProvider>
        <NavBar />

        <Routes>
          <Route
            path="/companies"
            element={<CompaniesPage />}
          />

          <Route
            path="/company/:id"
            element={<CompanyDetails />}
          />

          <Route
            path="/login"
            element={<AuthPage />}
          />

          <Route
            path="/book/:companyId/:serviceId"
            element={<BookingPage />}
          />

          <Route
            path="my-bookings"
            element={<MyBookingsPage />}

          />
          <Route
            path="/"
            element={<HomePage />}
          />

        </Routes>
      </CompanyProvider>
    </AuthProvider>
  );
};

export default App;
