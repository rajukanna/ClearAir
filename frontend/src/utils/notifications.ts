/** Browser Notification helper that requests explicit user permission before sending alerts. */

export function isNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export async function requestBrowserNotificationPermission(): Promise<NotificationPermission | "unsupported"> {
  if (!isNotificationSupported()) return "unsupported";
  if (Notification.permission === "granted") return "granted";
  return await Notification.requestPermission();
}

export function sendLocalPollutionNotification(title: string, body: string): boolean {
  if (!isNotificationSupported() || Notification.permission !== "granted") {
    return false;
  }
  new Notification(title, { body, tag: "clearair-india-aqi-alert" });
  return true;
}
