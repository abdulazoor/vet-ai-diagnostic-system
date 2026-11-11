import React from "react";

const NotificationCard = ({
  notification = {},
  onClick,
  onMarkAsRead,
  onDelete,
}) => {
  const type = notification.type || "general";

  const title =
    notification.title ||
    "System Notification";

  const message =
    notification.message ||
    "You have a new notification.";

  const isRead =
    Boolean(notification.isRead);

  const createdAt =
    notification.createdAt ||
    notification.date ||
    notification.timestamp;

  const getNotificationIcon = () => {
    switch (type.toLowerCase()) {
      case "case":
      case "case_update":
        return "📋";

      case "prescription":
        return "💊";

      case "veterinarian":
      case "vet_response":
        return "🩺";

      case "diagnosis":
      case "diagnostic":
        return "🔬";

      case "appointment":
        return "📅";

      case "message":
      case "communication":
        return "💬";

      case "security":
        return "🔐";

      default:
        return "🔔";
    }
  };

  const getNotificationTypeLabel = () => {
    switch (type.toLowerCase()) {
      case "case":
      case "case_update":
        return "Case Update";

      case "prescription":
        return "Prescription";

      case "veterinarian":
      case "vet_response":
        return "Veterinarian";

      case "diagnosis":
      case "diagnostic":
        return "Diagnostic Update";

      case "appointment":
        return "Appointment";

      case "message":
      case "communication":
        return "Message";

      case "security":
        return "Security";

      default:
        return "Notification";
    }
  };

  const formatDate = (value) => {
    if (!value) {
      return "Recently";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Recently";
    }

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (value) => {
    if (!value) {
      return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleCardClick = () => {
    if (typeof onClick === "function") {
      onClick(notification);
    }
  };

  const handleMarkAsRead = (event) => {
    event.stopPropagation();

    if (typeof onMarkAsRead === "function") {
      onMarkAsRead(notification);
    }
  };

  const handleDelete = (event) => {
    event.stopPropagation();

    if (typeof onDelete === "function") {
      onDelete(notification);
    }
  };

  return (
    <article
      className={`notification-card ${
        isRead ? "notification-read" : "notification-unread"
      }`}
      onClick={handleCardClick}
      role={
        typeof onClick === "function"
          ? "button"
          : undefined
      }
      tabIndex={
        typeof onClick === "function"
          ? 0
          : undefined
      }
      onKeyDown={(event) => {
        if (
          typeof onClick === "function" &&
          (event.key === "Enter" ||
            event.key === " ")
        ) {
          event.preventDefault();
          handleCardClick();
        }
      }}
    >
      <div className="notification-card-icon">
        {getNotificationIcon()}
      </div>

      <div className="notification-card-content">

        <div className="notification-card-top">

          <div>
            <span className="notification-type">
              {getNotificationTypeLabel()}
            </span>

            <h3>
              {title}
            </h3>
          </div>

          {!isRead && (
            <span
              className="notification-unread-dot"
              aria-label="Unread notification"
            />
          )}

        </div>

        <p className="notification-message">
          {message}
        </p>

        <div className="notification-card-meta">

          <span>
            {formatDate(createdAt)}
          </span>

          {formatTime(createdAt) && (
            <>
              <span className="notification-meta-separator">
                •
              </span>

              <span>
                {formatTime(createdAt)}
              </span>
            </>
          )}

        </div>

        {(notification.petName ||
          notification.caseId) && (
          <div className="notification-reference">

            {notification.petName && (
              <span>
                🐾 {notification.petName}
              </span>
            )}

            {notification.caseId && (
              <span>
                Case: {notification.caseId}
              </span>
            )}

          </div>
        )}

        <div className="notification-card-actions">

          {!isRead &&
            typeof onMarkAsRead ===
              "function" && (
              <button
                type="button"
                className="notification-action-button"
                onClick={handleMarkAsRead}
              >
                Mark as read
              </button>
            )}

          {typeof onDelete === "function" && (
            <button
              type="button"
              className="notification-action-button notification-delete-button"
              onClick={handleDelete}
            >
              Delete
            </button>
          )}

        </div>

      </div>
    </article>
  );
};

export default NotificationCard;
