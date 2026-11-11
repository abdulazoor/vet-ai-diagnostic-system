import React, { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({
  children,
  isAuthenticated,
  allowedRoles = [],
  userRole,
}) => {
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    if (
      allowedRoles.length > 0 &&
      !allowedRoles.includes(userRole)
    ) {
      return;
    }
  }, [
    isAuthenticated,
    allowedRoles,
    userRole,
  ]);

  /*
   * User is not authenticated.
   *
   * Send the user to the login page and
   * preserve the page they originally tried
   * to access.
   */
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
        }}
      />
    );
  }

  /*
   * The page requires a specific role, but
   * the current user does not have permission.
   */
  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(userRole)
  ) {
    return (
      <Navigate
        to="/unauthorized"
        replace
      />
    );
  }

  return children;
};

export default ProtectedRoute;

