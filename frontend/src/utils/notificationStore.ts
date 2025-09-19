// Define a clear type for our notification objects for better type safety.
export interface Notification {
  id: string;
  title: string;
  message: string;
  type:
    | "hr_pending_review"
    | "hr_decision"
    | "dept_pending_review"
    | "dept_decision";
  requestId: number;
  read: boolean;
  timestamp: Date;
}

// This will hold the state.
let globalNotifications: Notification[] = [];

// This will hold a list of functions to call when the state changes.
const listeners: Set<() => void> = new Set();

// A function that components can call to be notified of changes.
export function subscribe(listener: () => void) {
  listeners.add(listener);
  // Return an `unsubscribe` function for cleanup
  return () => {
    listeners.delete(listener);
  };
}

// A helper to notify all subscribed components that the state has changed.
function notify() {
  listeners.forEach((listener) => listener());
}

export function getNotifications(): Notification[] {
  // Return a copy to prevent direct mutation.
  return [...globalNotifications];
}

export function addNotification(
  notification: Omit<Notification, "id" | "timestamp" | "read">
) {
  const newNotification: Notification = {
    ...notification,
    id: `${notification.type}_${notification.requestId}_${Date.now()}`,
    timestamp: new Date(),
    read: false,
  };

  // Check if a similar notification already exists to avoid duplicates.
  const exists = globalNotifications.some(
    (n) =>
      n.requestId === newNotification.requestId &&
      n.type === newNotification.type
  );

  if (!exists) {
    // Add the new notification to the beginning and keep the list size to 20.
    globalNotifications = [
      newNotification,
      ...globalNotifications.slice(0, 19),
    ];
    // Notify all subscribed components of the change.
    notify();
  }
}

export function markNotificationsAsRead() {
  let wasChanged = false;
  globalNotifications = globalNotifications.map((n) => {
    if (!n.read) {
      wasChanged = true;
      return { ...n, read: true };
    }
    return n;
  });

  // Only notify if something actually changed.
  if (wasChanged) {
    notify();
  }
}
