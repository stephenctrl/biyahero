import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { AuthModalMode } from '../context/AuthContext';

export function AuthModal() {
  const {
    isAuthModalOpen,
    authModalMode,
    closeAuthModal,
    signIn,
    register,
  } = useAuth();

  const [mode, setMode] = useState<AuthModalMode>(authModalMode);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const usernameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isAuthModalOpen) {
      setMode(authModalMode);
      setError(null);
      setPassword('');
      window.setTimeout(() => {
        usernameInputRef.current?.focus();
      }, 20);
    }
  }, [isAuthModalOpen, authModalMode]);

  useEffect(() => {
    if (!isAuthModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedUser = username.trim();
    if (trimmedUser.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const result =
      mode === 'login'
        ? await signIn(trimmedUser, password)
        : await register(trimmedUser, password);

    setIsSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setUsername('');
    setPassword('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary/45 px-4 py-6"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="w-full max-w-md bg-surface-card border-2 border-outline rounded-xl shadow-lg p-6 md:p-8 flex flex-col gap-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-secondary">
              PRIVATE HISTORY ACCESS
            </span>
            <h2
              id="auth-modal-title"
              className="font-headline text-headline-md text-on-surface-card"
            >
              {mode === 'login' ? 'Sign In to Your Account' : 'Create an Account'}
            </h2>
          </div>

          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close sign in dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-secondary hover:bg-sky-blue hover:text-primary transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Account mode"
          className="grid grid-cols-2 p-1 rounded-full bg-surface border border-outline-subtle"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`py-2 rounded-full font-label text-label-md transition-colors ${
              mode === 'login'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface hover:text-secondary'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`py-2 rounded-full font-label text-label-md transition-colors ${
              mode === 'register'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface hover:text-secondary'
            }`}
          >
            Create Account
          </button>
        </div>

        <p className="font-body text-body-md text-secondary text-pretty">
          Your check-ins and Digital Journal tickets are kept private to your
          account. Or stay as a guest to keep your history strictly on this
          device.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-on-surface-card">
              Username
            </span>
            <input
              ref={usernameInputRef}
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g., commuter_07"
              className="w-full rounded-md bg-surface border border-outline-subtle px-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-primary/60 focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-on-surface-card">
              Password
            </span>
            <input
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-md bg-surface border border-outline-subtle px-4 py-2.5 font-body text-body-md text-on-surface placeholder:text-primary/60 focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none"
            />
          </label>

          {error && (
            <p
              role="alert"
              className="font-body text-body-md text-primary bg-sky-blue border border-secondary rounded-md px-4 py-2"
            >
              {error}
            </p>
          )}

          <div className="flex flex-col gap-2 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-secondary disabled:opacity-60 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {isSubmitting
                ? mode === 'login'
                  ? 'Signing In...'
                  : 'Creating Account...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
            </button>

            <button
              type="button"
              onClick={closeAuthModal}
              className="w-full py-2.5 rounded-full bg-surface border border-outline-subtle text-on-surface font-label text-label-md hover:bg-sky-blue transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              Continue as Guest
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
