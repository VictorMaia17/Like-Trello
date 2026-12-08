import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { listNotifications, markNotificationOpened } from "../../services/notificationService";

const POLL_INTERVAL_MS = 15000;

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const knownIds = useRef(new Set());
  const redirectAttempts = useRef(new Set());
  const active = useRef(true);
  const navigate = useNavigate();

  const loadNotifications = useCallback(async () => {
    if (!active.current) return;
    try {
      const currentNotifications = await listNotifications();
      if (!active.current) return;
      const newProjectNotifications = currentNotifications.filter(
        (notification) => notification.type === "PROJECT_MEMBER_ADDED"
          && !knownIds.current.has(notification.id),
      );
      knownIds.current = new Set(currentNotifications.map((notification) => notification.id));
      setNotifications(currentNotifications);
      setError("");

      if (newProjectNotifications.length > 0) {
        window.dispatchEvent(new Event("darutask:project-membership-updated"));
      }

      const pendingRedirect = currentNotifications.find(
        (notification) => notification.redirectPending
          && !redirectAttempts.current.has(notification.id),
      );
      if (!pendingRedirect) return;

      redirectAttempts.current.add(pendingRedirect.id);
      await markNotificationOpened(pendingRedirect.id);
      if (!active.current) return;
      setNotifications((current) => current.map((notification) => (
        notification.id === pendingRedirect.id
          ? { ...notification, readAt: new Date().toISOString(), redirectPending: false }
          : notification
      )));
      navigate(`/projeto/${pendingRedirect.projectId}`, { replace: true });
    } catch (requestError) {
      console.error("Erro ao carregar notificações:", requestError);
      if (active.current) setError("Não foi possível carregar as notificações. Tente novamente.");
    }
  }, [navigate]);

  useEffect(() => {
    active.current = true;
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") loadNotifications();
    };

    const initialLoadId = window.setTimeout(loadNotifications, 0);
    const intervalId = window.setInterval(loadNotifications, POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      active.current = false;
      window.clearTimeout(initialLoadId);
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadNotifications]);

  const handleOpenNotification = async (notification) => {
    try {
      await markNotificationOpened(notification.id);
      setNotifications((current) => current.map((item) => (
        item.id === notification.id
          ? { ...item, readAt: new Date().toISOString(), redirectPending: false }
          : item
      )));
      setOpen(false);
      navigate(`/projeto/${notification.projectId}`);
    } catch (requestError) {
      console.error("Erro ao abrir notificação:", requestError);
      setError("Não foi possível abrir esta notificação. Tente novamente.");
    }
  };

  const unreadCount = notifications.filter((notification) => !notification.readAt).length;

  return (
    <div className="fixed right-4 top-4 z-[60]">
      <button
        type="button"
        aria-label={`Notificações${unreadCount ? `, ${unreadCount} não lidas` : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-md transition hover:bg-gray-50"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          aria-label="Central de notificações"
          className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl"
        >
          <header className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <h2 className="font-semibold text-gray-800">Notificações</h2>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fechar notificações" className="rounded px-2 text-gray-500 hover:bg-gray-100">
              ×
            </button>
          </header>
          {error && <p role="alert" className="px-4 py-3 text-sm text-red-700">{error}</p>}
          {notifications.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-gray-500">Você não tem notificações.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto divide-y divide-gray-100">
              {notifications.map((notification) => (
                <li key={notification.id}>
                  <button
                    type="button"
                    onClick={() => handleOpenNotification(notification)}
                    className={`w-full px-4 py-3 text-left transition hover:bg-gray-50 ${notification.readAt ? "" : "bg-red-50/60"}`}
                  >
                    <span className="block text-sm text-gray-800">{notification.message}</span>
                    <span className="mt-1 block text-xs text-gray-500">
                      {new Date(notification.createdAt).toLocaleString("pt-BR")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
