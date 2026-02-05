import React, { isValidElement } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import LoadingSpinner from "../shared/LoadingSpinner";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // Show loading state
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <LoadingSpinner size="large" />
        <p className="mt-4 text-gray-600 animate-pulse">
          Verifying your session...
        </p>
      </div>
    );
  }

  // Check authentication
  if (!user) {
    console.warn("ProtectedRoute: No user found, redirecting to login");
    
    // Store current path for post-login redirect (optional)
    const returnUrl = window.location.pathname + window.location.search;
    if (returnUrl !== '/login' && returnUrl !== '/') {
      localStorage.setItem('returnUrl', returnUrl);
    }
    
    return <Navigate to="/login" replace state={{ from: returnUrl }} />;
  }

  // Debug log for development
  if (process.env.NODE_ENV === 'development') {
    console.log("ProtectedRoute: User authenticated:", user.username);
  }

  // Check if children is a valid React element
  // Using React's built-in isValidElement is better than checking $$typeof
  if (children && isValidElement(children)) {
    return children;
  }

  // For nested routes, render the outlet
  return <Outlet />;
};

export default ProtectedRoute;