import React, { useMemo, useState } from "react";
import NotificationCard from "../components/NotificationCard";

const Notifications = ({
  notifications = [],
  onNotificationClick,
}) => {
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [localNotifications, setLocalNotifications] =
    useState(notifications);

  const notificationList =
    notifications.length > 0
      ? notifications
      : localNotifications;

  const unreadCount = notificationList.filter(
    (notification) => !notification?.isRead
  ).length;

  const filteredNotifications = useMemo(() => {
    const search = searchTerm
      .trim()
      .toLowerCase();

    return notificationList.filter(
      (notification) => {
        const title =
          notification?.title || "";

        const message =
          notification?.message || "";

        const petName =
          notification?.petName || "";

        const type =
          notification?.type || "general";

        const text = [
          title,
          message,
          petName,
          type,
        ]
          .join(" ")
          .toLowerCase();

        const matchesSearch =
          !search ||
          text.includes(search);

        let matchesFilter = true;

        if (activeFilter === "Unread") {
          matchesFilter =
            !notification?.isRead;
        }

        if (activeFilter === "Read") {
          matchesFilter =
            Boolean(notification?.isRead);
        }

        if (activeFilter === "Cases") {
          matchesFilter = [
            "case",
            "case_update",
          ].includes(
            String(type).toLowerCase()
          );
        }

        if (activeFilter === "Prescriptions") {
          matchesFilter =
            String(type).toLowerCase() ===
            "prescription";
        }

        if (activeFilter === "Messages") {
          matchesFilter = [
            "message",
            "communication",
            "vet_response",
            "veterinarian",
          ].includes(
            String(type).toLowerCase()
          );
        }

        return (
          matchesSearch &&
          matchesFilter
        );
      }
    );
  }, [
    notificationList,
    activeFilter,
    searchTerm,
  ]);

  const updateNotificationState = (
    notification,
    updates
  ) => {
    setLocalNotifications(
      (previousNotifications) =>
        previousNotifications.map(
          (item) =>
            item.id === notification.id
              ? {
                  ...item,
                  ...updates,
                }
              : item
        )
    );
  };

  const handleMarkAsRead = (
    notification
  ) => {
    updateNotificationState(
      notification,
      {
        isRead: true,
      }
    );
  };

  const handleDelete = (
    notification
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this notification?"
      );

    if (!confirmed) {
      return;
    }

    setLocalNotifications(
      (previousNotifications) =>
        previousNotifications.filter(
          (item) =>
            item.id !== notification.id
        )
    );
  };

  const handleMarkAllAsRead = () => {
    setLocalNotifications(
      (previousNotifications) =>
        previousNotifications.map(
          (notification) => ({
            ...notification,
            isRead: true,
          })
        )
    );
  };

  const handleNotificationClick = (
    notification
  ) => {
    if (!notification?.isRead) {
      updateNotificationState(
        notification,
        {
          isRead: true,
        }
      );
    }

    if (
      typeof onNotificationClick ===
      "function"
    ) {
      onNotificationClick(
        notification
      );
    }
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  const clearFilters = () => {
    setSearchTerm("");
    setActiveFilter("All");
  };

  return (
    <div className="page-container notifications-page">
      <div className="page-content">

        {/* Page Header */}

        <div className="notifications-page-header">

          <div>

            <p className="page-label">
              Pet Owner
            </p>

            <h1>
              Notifications
            </h1>

            <p>
              Stay updated with case progress,
              diagnostic results, prescriptions,
              and veterinary communication.
            </p>

          </div>

          <div className="notifications-header-icon">
            🔔
          </div>

        </div>

        {/* Notification Summary */}

        <section className="notifications-summary">

          <div className="notification-summary-card">

            <div className="notification-summary-icon">
              🔔
            </div>

            <div>
              <span>
                Total Notifications
              </span>

              <strong>
                {notificationList.length}
              </strong>
            </div>

          </div>

          <div className="notification-summary-card">

            <div className="notification-summary-icon">
              ●
            </div>

            <div>
              <span>
                Unread
              </span>

              <strong>
                {unreadCount}
              </strong>
            </div>

          </div>

          <div className="notification-summary-card">

            <div className="notification-summary-icon">
              ✓
            </div>

            <div>
              <span>
                Read
              </span>

              <strong>
                {notificationList.length -
                  unreadCount}
              </strong>
            </div>

          </div>

        </section>

        {/* Notification List */}

        <section className="notifications-list-section">

          <div className="notifications-list-heading">

            <div>

              <p className="page-label">
                Communication Centre
              </p>

              <h2>
                Recent Notifications
              </h2>

            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                className="secondary-button"
                onClick={handleMarkAllAsRead}
              >
                Mark All as Read
              </button>
            )}

          </div>

          {/* Search */}

          <div className="notifications-search-wrapper">

            <span className="notifications-search-icon">
              🔎
            </span>

            <input
              type="text"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="Search notifications..."
              className="notifications-search-input"
            />

            {searchTerm && (
              <button
                type="button"
                className="clear-search-button"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                ×
              </button>
            )}

          </div>

          {/* Filters */}

          <div className="notifications-filters">

            {[
              "All",
              "Unread",
              "Read",
              "Cases",
              "Prescriptions",
              "Messages",
            ].map((filter) => (
              <button
                key={filter}
                type="button"
                className={`notification-filter-button ${
                  activeFilter === filter
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  setActiveFilter(filter)
                }
              >
                {filter}

                {filter === "Unread" &&
                  unreadCount > 0 && (
                    <span className="notification-filter-count">
                      {unreadCount}
                    </span>
                  )}
              </button>
            ))}

          </div>

          {/* Active Filter Message */}

          {(searchTerm ||
            activeFilter !== "All") && (
            <div className="notifications-active-filter">

              <span>
                Showing{" "}
                {filteredNotifications.length}{" "}
                notification
                {filteredNotifications.length ===
                1
                  ? ""
                  : "s"}
              </span>

              <button
                type="button"
                onClick={clearFilters}
              >
                Clear Filters
              </button>

            </div>
          )}

          {/* Notification Cards */}

          {filteredNotifications.length >
          0 ? (

            <div className="notifications-list">

              {filteredNotifications.map(
                (notification, index) => (
                  <NotificationCard
                    key={
                      notification?.id ||
                      `notification-${index}`
                    }
                    notification={
                      notification
                    }
                    onClick={
                      handleNotificationClick
                    }
                    onMarkAsRead={
                      handleMarkAsRead
                    }
                    onDelete={
                      handleDelete
                    }
                  />
                )
              )}

            </div>

          ) : (

            <div className="notifications-empty-state">

              <div className="notifications-empty-icon">
                🔔
              </div>

              <h2>
                No Notifications Found
              </h2>

              {notificationList.length ===
              0 ? (
                <p>
                  You currently have no
                  notifications. Updates about
                  your pet's cases and
                  prescriptions will appear here.
                </p>
              ) : (
                <p>
                  No notifications match your
                  current search or filter.
                </p>
              )}

              {(searchTerm ||
                activeFilter !==
                  "All") && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={
                    clearFilters
                  }
                >
                  Clear Filters
                </button>
              )}

            </div>

          )}

        </section>

        {/* Communication Information */}

        <section className="notifications-information-card">

          <div className="notifications-information-icon">
            💬
          </div>

          <div>

            <h3>
              Veterinary Communication
            </h3>

            <p>
              Notifications may include
              updates about submitted cases,
              AI-assisted diagnostic results,
              veterinary assessments,
              prescriptions, and other
              important information related to
              your pet's care.
            </p>

          </div>

        </section>

      </div>
    </div>
  );
};

export default Notifications;
