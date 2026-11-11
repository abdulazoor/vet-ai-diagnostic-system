import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const RoleBasedRoute = ({
  children,
  isAuthenticated,
  userRole,
  allowedRoles = [],
}) => {
  const location = useLocation();

  // User must be logged in first.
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

  // If no roles are specified, authentication alone
  // is sufficient to access the route.
  if (allowedRoles.length === 0) {
    return children;
  }

  // Check whether the current user's role is authorised.
  const hasPermission = allowedRoles.includes(
    userRole
  );

  if (!hasPermission) {
    return (
      <Navigate
        to="/unauthorized"
        replace
        state={{
          attemptedPath: location.pathname,
          userRole,
        }}
      />
    );
  }

  return children;
};

export default RoleBasedRoute;

