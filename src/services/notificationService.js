import api from "./api";

export const listNotifications = async () => {
  const { data } = await api.get("/notifications");
  return data;
};

export const markNotificationOpened = async (id) => {
  await api.patch(`/notifications/${id}/open`);
};

export const findPendingProjectRedirect = async () => {
  const notifications = await listNotifications();
  const pending = notifications.find((notification) => notification.redirectPending);
  if (!pending) return null;

  await markNotificationOpened(pending.id);
  return `/projeto/${pending.projectId}`;
};
