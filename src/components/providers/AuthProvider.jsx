"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  Suspense,
} from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const AuthContext = createContext({
  user: null,
  profile: null,
  role: null,
  loading: true,
  refreshSession: async () => {},
  signOut: async () => {},
});

function AuthRouteSync({ onRouteChange }) {
  const pathname = usePathname();
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      onRouteChange();
    }
  }, [pathname, onRouteChange]);

  return null;
}

export function AuthProvider({
  children,
  initialUser = null,
  initialProfile = null,
}) {
  const [user, setUser] = useState(initialUser);
  const [profile, setProfile] = useState(initialProfile);
  const [role, setRole] = useState(initialProfile?.role || null);
  const [loading, setLoading] = useState(!initialUser);
  const syncSeqRef = useRef(0);

  const fetchProfile = useCallback(async (userId, supabaseClient, seqId) => {
    try {
      const client = supabaseClient || createClient();
      const { data: p } = await client
        .from("profiles")
        .select("id, full_name, role, phone")
        .eq("id", userId)
        .maybeSingle();

      if (seqId !== undefined && syncSeqRef.current !== seqId) return;

      if (p) {
        setProfile(p);
        if (p.role) {
          setRole(p.role);
        }
      }
    } catch {
      // Abaikan error jaringan lokal
    }
  }, []);

  const syncSession = useCallback(async () => {
    const seqId = ++syncSeqRef.current;
    const supabase = createClient();

    try {
      // 1. Baca session lokal dari cookie secara cepat agar UI tidak berkedip ke mode guest
      const { data: sessionData } = await supabase.auth.getSession();
      if (syncSeqRef.current !== seqId) return;

      const sessionUser = sessionData?.session?.user || null;
      if (sessionUser) {
        setUser(sessionUser);
        setRole((prev) => prev || sessionUser.user_metadata?.role || "penyewa");
        fetchProfile(sessionUser.id, supabase, seqId);
      }

      // 2. Verifikasi ke server Supabase untuk memastikan session valid & terbaru
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (syncSeqRef.current !== seqId) return;

      const verifiedUser = userData?.user || null;
      if (verifiedUser) {
        setUser(verifiedUser);
        setRole((prev) => prev || verifiedUser.user_metadata?.role || "penyewa");
        await fetchProfile(verifiedUser.id, supabase, seqId);
      } else if (!userError || userError.status === 401 || userError.status === 403 || !sessionUser) {
        setUser(null);
        setProfile(null);
        setRole(null);
      }
    } catch {
      // Jika gagal jaringan sementara namun session lokal ada, jangan paksa logout
    } finally {
      if (syncSeqRef.current === seqId) {
        setLoading(false);
      }
    }
  }, [fetchProfile]);

  const signOut = useCallback(async () => {
    syncSeqRef.current += 1;
    try {
      setLoading(true);
      const supabase = createClient();

      // 1. Sign out di sisi browser client Supabase (membersihkan cookies & storage lokal browser)
      await supabase.auth.signOut().catch(() => {});

      // 2. Bersihkan state memori secara instan
      setUser(null);
      setProfile(null);
      setRole(null);

      // 3. Panggil endpoint server route handler POST untuk memastikan cookie server dihapus tuntas
      await fetch("/auth/keluar", { method: "POST" }).catch(() => {});

      // 4. Arahkan pengguna ke beranda dengan hard reload untuk membersihkan semua router cache
      window.location.href = "/";
    } catch (err) {
      console.error("Gagal melakukan proses keluar:", err);
      setUser(null);
      setProfile(null);
      setRole(null);
      window.location.href = "/";
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let isMounted = true;

    syncSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!isMounted) return;
        const seqId = ++syncSeqRef.current;

        if (session?.user) {
          setUser(session.user);
          const metaRole = session.user.user_metadata?.role || "penyewa";
          setRole((prev) => prev || metaRole);
          setLoading(false);
          fetchProfile(session.user.id, supabase, seqId);
        } else if (event === "SIGNED_OUT" || event === "INITIAL_SESSION") {
          if (!session) {
            setUser(null);
            setProfile(null);
            setRole(null);
            setLoading(false);
          }
        }
      }
    );

    const handleFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        syncSession();
      }
    };

    window.addEventListener("focus", syncSession);
    document.addEventListener("visibilitychange", handleFocusOrVisible);

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
      window.removeEventListener("focus", syncSession);
      document.removeEventListener("visibilitychange", handleFocusOrVisible);
    };
  }, [fetchProfile, syncSession]);

  return (
    <AuthContext.Provider
      value={{ user, profile, role, loading, refreshSession: syncSession, signOut }}
    >
      <Suspense fallback={null}>
        <AuthRouteSync onRouteChange={syncSession} />
      </Suspense>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
