"use client";

import { useState, useEffect } from "react";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function BellIcon({ className = "w-4 h-4 shrink-0" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function SendIcon({ className = "w-3.5 h-3.5 shrink-0" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  );
}

export default function PushNotificationButton({ className = "" }) {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [permission, setPermission] = useState("default");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window) {
      setIsSupported(true);
      setPermission(Notification.permission);

      navigator.serviceWorker.ready.then((reg) => {
        reg.pushManager.getSubscription().then((sub) => {
          if (sub) {
            setIsSubscribed(true);
          }
        });
      });
    }
  }, []);

  const handleSubscribe = async () => {
    if (!isSupported) {
      setMessage("Browser Anda tidak mendukung Web Push Notification.");
      return;
    }

    if (!vapidPublicKey) {
      setMessage("NEXT_PUBLIC_VAPID_PUBLIC_KEY belum dikonfigurasi.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      const perm = await Notification.requestPermission();
      setPermission(perm);

      if (perm !== "granted") {
        setMessage("Izin notifikasi ditolak oleh pengguna.");
        setLoading(false);
        return;
      }

      const convertedKey = urlBase64ToUint8Array(vapidPublicKey);
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertedKey,
      });

      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setIsSubscribed(true);
        setMessage("Notifikasi aktif untuk perangkat ini.");
        setTimeout(() => setMessage(""), 4000);
      } else {
        setMessage(json.error || "Gagal mendaftarkan notifikasi di server.");
      }
    } catch (err) {
      console.error("Gagal berlangganan push notification:", err);
      setMessage(err.message || "Gagal mengaktifkan notifikasi.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    setLoading(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await sub.unsubscribe();
        await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
      }
      setIsSubscribed(false);
      setMessage("Notifikasi dinonaktifkan.");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error("Gagal unregister push notification:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleTestNotification = async () => {
    setLoading(true);
    setMessage("Mengirim notifikasi percobaan...");
    try {
      const res = await fetch("/api/push/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Uji Notifikasi SewaAset",
          message: "Notifikasi SewaAset aktif di perangkat Anda. Kabar status sewa akan muncul otomatis di sini.",
          url: "/penyewa/dashboard",
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage("Notifikasi percobaan dikirim. Periksa pemberitahuan browser Anda.");
        setTimeout(() => setMessage(""), 5000);
      } else {
        setMessage(data.error || "Gagal mengirim notifikasi percobaan.");
      }
    } catch (e) {
      setMessage(e.message || "Gagal mengirim notifikasi percobaan.");
    } finally {
      setLoading(false);
    }
  };

  if (!isSupported) {
    return null;
  }

  return (
    <div className={`inline-flex flex-col items-start gap-1.5 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        {isSubscribed ? (
          <>
            <button
              type="button"
              onClick={handleUnsubscribe}
              disabled={loading}
              title="Klik untuk menonaktifkan Web Push"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#dff3e8] text-[#17633c] border border-[#b8e4cd] hover:bg-[#cdebd9] transition-colors cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-[#17633c]" />
              <BellIcon className="w-3.5 h-3.5" />
              <span>Notifikasi Aktif</span>
            </button>

            <button
              type="button"
              onClick={handleTestNotification}
              disabled={loading}
              title="Kirim notifikasi uji coba melalui background worker"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-[#0a4a56] hover:bg-slate-100 border border-[#d9e1e7] transition-colors cursor-pointer"
            >
              <SendIcon />
              <span>{loading ? "Mengirim..." : "Uji Notifikasi"}</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={handleSubscribe}
            disabled={loading}
            title="Aktifkan notifikasi Web Push untuk menerima kabar sewa aset secara real-time"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-[#f2a33a] text-[#16222b] hover:bg-[#e29329] shadow-xs transition-colors cursor-pointer"
          >
            <BellIcon className="w-4 h-4" />
            <span>{loading ? "Mendaftarkan..." : "Aktifkan Notifikasi"}</span>
          </button>
        )}
      </div>

      {message && (
        <span className="text-[11px] text-[#16222b] font-medium bg-white/95 border border-slate-200 px-2.5 py-1 rounded-md shadow-xs">
          {message}
        </span>
      )}
      {permission === "denied" && (
        <span className="text-[11px] text-[#fadcdc] font-medium">
          Izin notifikasi diblokir di browser. Buka pengaturan situs untuk mengizinkan.
        </span>
      )}
    </div>
  );
}
