"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { useLang } from "./LanguageProvider";
import { LangToggle } from "./LangToggle";
import { ThemeToggle } from "./ThemeToggle";

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60_000; // 1 menit

interface AdminAuthGateProps {
  children: ReactNode;
}

export function AdminAuthGate({ children }: AdminAuthGateProps) {
  const { lang } = useLang();
  const isEn = lang === "en";

  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!supabase) {
      setChecking(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setAuthenticated(Boolean(data.session));
      setChecking(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthenticated(Boolean(session));
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!lockedUntil || lockedUntil <= Date.now()) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [lockedUntil]);

  const remainingLockSec = Math.max(0, Math.ceil((lockedUntil - now) / 1000));
  const isLocked = remainingLockSec > 0;

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (isLocked) return;

    if (!supabase) {
      setError(
        isEn
          ? "Supabase is not configured. Check .env.local."
          : "Supabase belum terkonfigurasi. Cek file .env.local."
      );
      return;
    }

    setSubmitting(true);
    const { error: authErr } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    setSubmitting(false);

    if (authErr) {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      setPassword("");

      if (nextAttempts >= MAX_ATTEMPTS) {
        setLockedUntil(Date.now() + LOCKOUT_MS);
        setAttempts(0);
        setError(
          isEn
            ? "Too many failed attempts. Please wait 60 seconds."
            : "Terlalu banyak percobaan gagal. Tunggu 60 detik."
        );
      } else {
        setError(
          isEn
            ? "Invalid email or password."
            : "Email atau kata sandi salah."
        );
      }
      return;
    }

    setAttempts(0);
    setPassword("");
  };

  if (checking) {
    return (
      <div className="login-shell">
        <p className="eyebrow">
          {isEn ? "Checking session…" : "Memeriksa sesi…"}
        </p>
      </div>
    );
  }

  if (authenticated) {
    return <>{children}</>;
  }

  return (
    <div className="login-shell">
      <div className="login-topbar">
        <Link href="/" className="link-btn">
          &larr; {isEn ? "Back to Store" : "Kembali ke Toko"}
        </Link>
        <div className="header-actions">
          <LangToggle />
          <ThemeToggle />
        </div>
      </div>

      <div className="login-card">
        <div className="login-brand">
          <img
            src="/images/logo.webp"
            alt="Sawah Interior"
            className="brand-logo"
            width={180}
            height={54}
          />
          <p className="eyebrow" style={{ marginTop: "0.75rem", marginBottom: 0 }}>
            {isEn ? "Admin Access Only" : "Khusus Admin Workshop"}
          </p>
          <h1>{isEn ? "Sign In" : "Masuk Admin"}</h1>
        </div>

        <form className="login-form" onSubmit={handleLogin} autoComplete="off">
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              name="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sawahinterior01@gmail.com"
              disabled={isLocked || submitting}
            />
          </label>

          <label className="field">
            <span>{isEn ? "Password" : "Kata Sandi"}</span>
            <div className="login-pass-wrap">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isLocked || submitting}
              />
              <button
                type="button"
                className="login-eye-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (isEn ? "Hide" : "Tutup") : isEn ? "Show" : "Lihat"}
              </button>
            </div>
          </label>

          {error && (
            <p className="admin-upload-error" role="alert">
              {error}
            </p>
          )}

          {isLocked && (
            <p className="admin-upload-error" role="status">
              {isEn
                ? `Locked for ${remainingLockSec}s`
                : `Terkunci sementara (${remainingLockSec} detik)`}
            </p>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isLocked || submitting}
            style={{ width: "100%" }}
          >
            {submitting
              ? isEn
                ? "Signing in…"
                : "Memproses…"
              : isEn
                ? "Sign In"
                : "Masuk"}
          </button>
        </form>

        <p className="login-note">
          {isEn
            ? "Registration is disabled. Protected by Supabase Auth & Row Level Security."
            : "Pendaftaran akun dinonaktifkan. Dilindungi Supabase Auth & Row Level Security."}
        </p>
      </div>
    </div>
  );
}
