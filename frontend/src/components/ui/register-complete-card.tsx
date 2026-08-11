'use client';

import { useActionState, useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, ImagePlus } from 'lucide-react';
import { pixelFont } from '@/lib/fonts';

export type CompleteRegistrationState = {
  error?: string;
  username?: string;
};

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

interface RegisterCompleteCardProps {
  email: string;
  token: string;
  completeAction: (
    prevState: CompleteRegistrationState,
    formData: FormData
  ) => Promise<CompleteRegistrationState>;
}

export default function RegisterCompleteCard({ email, token, completeAction }: RegisterCompleteCardProps) {
  const [state, formAction, pending] = useActionState(completeAction, {});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [avatarFileName, setAvatarFileName] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  return (
    <>
      <style>{`
        .register-complete-page {
          --color-bg: #000;
          --color-fg: #fff;
          --color-accent: #ff00ff;
          --color-focus: #22d3ee;
          --color-error: #f87171;
          --color-text-muted: #64748b;
          --color-text-subtle: #94a3b8;
          --color-border: rgba(255, 255, 255, 0.15);
          --color-border-strong: rgba(255, 255, 255, 0.55);
          --color-surface: rgba(255, 255, 255, 0.05);
          --color-surface-focus: rgba(255, 255, 255, 0.08);
        }

        .register-complete-page * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .register-complete-page {
          background: var(--color-bg);
          min-height: 100dvh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .register-complete-page .card {
          position: relative;
          width: 100%;
          max-width: 420px;
          background: var(--color-bg);
          border: 2px solid var(--color-border);
          padding: 2.5rem 2rem;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .register-complete-page .corner-deco {
          position: absolute;
          width: 22px;
          height: 22px;
          border: 4px solid var(--color-border-strong);
        }

        .register-complete-page .corner-tl {
          top: -2px;
          left: -2px;
          border-right: none;
          border-bottom: none;
        }

        .register-complete-page .corner-tr {
          top: -2px;
          right: -2px;
          border-left: none;
          border-bottom: none;
        }

        .register-complete-page .corner-bl {
          bottom: -2px;
          left: -2px;
          border-right: none;
          border-top: none;
        }

        .register-complete-page .corner-br {
          bottom: -2px;
          right: -2px;
          border-left: none;
          border-top: none;
        }

        .register-complete-page .title {
          font-size: 1rem;
          color: var(--color-fg);
          margin-bottom: 8px;
          text-shadow: 2px 2px 0px var(--color-accent);
        }

        .register-complete-page .subtitle {
          font-size: 0.55rem;
          color: var(--color-text-subtle);
          margin-bottom: 24px;
          text-align: center;
          line-height: 1.6;
        }

        .register-complete-page form {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .register-complete-page .input-field {
          max-width: 380px;
          width: 100%;
          background-color: var(--color-surface);
          border: 2px solid var(--color-border);
          margin: 8px 0;
          height: 50px;
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0 1rem;
          position: relative;
          transition: 0.3s;
        }

        .register-complete-page .input-field.readonly {
          opacity: 0.6;
        }

        .register-complete-page .input-field:focus-within {
          background-color: var(--color-surface-focus);
          border-color: var(--color-focus);
        }

        .register-complete-page .input-field .input-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: var(--color-text-subtle);
        }

        .register-complete-page .input-field input {
          background: none;
          outline: none;
          border: none;
          line-height: 1;
          font-size: 0.6rem;
          color: var(--color-fg);
          width: 100%;
          min-width: 0;
          font-family: inherit;
        }

        .register-complete-page .input-field input::placeholder {
          color: var(--color-text-muted);
        }

        .register-complete-page .input-field .prefix {
          flex-shrink: 0;
          font-size: 0.55rem;
          color: var(--color-text-subtle);
          white-space: nowrap;
        }

        .register-complete-page .input-field .toggle-visibility {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: none;
          border: none;
          padding: 0;
          color: var(--color-text-subtle);
          cursor: pointer;
        }

        .register-complete-page .input-field .toggle-visibility:hover {
          color: var(--color-focus);
        }

        .register-complete-page .avatar-field {
          cursor: pointer;
        }

        .register-complete-page .avatar-filename {
          font-size: 0.55rem;
          color: var(--color-text-muted);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .register-complete-page .avatar-input {
          position: absolute;
          width: 1px;
          height: 1px;
          opacity: 0;
          overflow: hidden;
        }

        .register-complete-page .field-hint {
          width: 100%;
          max-width: 380px;
          font-size: 0.5rem;
          color: var(--color-text-muted);
          line-height: 1.5;
          margin: -4px 0 8px;
        }

        .register-complete-page .btn {
          width: 100%;
          max-width: 380px;
          background-color: var(--color-bg);
          border: 2px solid var(--color-fg);
          outline: none;
          height: 46px;
          color: var(--color-fg);
          text-transform: uppercase;
          margin: 16px 0 0;
          cursor: pointer;
          transition: 0.3s;
          font-size: 0.6rem;
          font-family: inherit;
        }

        .register-complete-page .btn:hover {
          background-color: var(--color-fg);
          color: var(--color-bg);
        }

        .register-complete-page .btn:disabled {
          opacity: 0.5;
          cursor: default;
        }

        .register-complete-page .error-text {
          width: 100%;
          max-width: 380px;
          color: var(--color-error);
          font-size: 0.55rem;
          line-height: 1.5;
          margin-top: 6px;
        }
      `}</style>

      <div className={`register-complete-page ${pixelFont.className}`}>
        <div className="card">
          <span className="corner-deco corner-tl" aria-hidden="true" />
          <span className="corner-deco corner-tr" aria-hidden="true" />
          <span className="corner-deco corner-bl" aria-hidden="true" />
          <span className="corner-deco corner-br" aria-hidden="true" />

          <h2 className="title">Lengkapi Akun</h2>
          <p className="subtitle">Satu langkah lagi. Buat username dan kata sandi untuk akun tip.ly kamu.</p>

          <form action={formAction}>
            <input type="hidden" name="token" value={token} />

            <div className="input-field readonly">
              <span className="input-icon"><Mail size={16} /></span>
              <input type="email" value={email} disabled readOnly />
            </div>

            <div className="input-field">
              <span className="input-icon"><User size={16} /></span>
              <span className="prefix">tip.ly/</span>
              <input
                key={state.username ?? 'username-initial'}
                type="text"
                name="username"
                placeholder="namakamu"
                defaultValue={state.username ?? ''}
                required
              />
            </div>
            <p className="field-hint">Username akan menjadi link tip.ly kamu.</p>

            <div className="input-field">
              <span className="input-icon"><Lock size={16} /></span>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Kata sandi"
                required
                minLength={8}
              />
              <button
                type="button"
                className="toggle-visibility"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div className="input-field">
              <span className="input-icon"><Lock size={16} /></span>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                placeholder="Konfirmasi kata sandi"
                required
                minLength={8}
              />
              <button
                type="button"
                className="toggle-visibility"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={showConfirmPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <label className="input-field avatar-field">
              <span className="input-icon"><ImagePlus size={16} /></span>
              <span className="avatar-filename">{avatarFileName ?? 'Foto profil (opsional)'}</span>
              <input
                type="file"
                name="avatar"
                accept="image/png,image/jpeg,image/webp"
                className="avatar-input"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && file.size > MAX_AVATAR_BYTES) {
                    setAvatarError('Ukuran file maksimal 2MB.');
                    setAvatarFileName(null);
                    e.target.value = '';
                    return;
                  }
                  setAvatarError(null);
                  setAvatarFileName(file?.name ?? null);
                }}
              />
            </label>
            <p className="field-hint">PNG, JPEG, atau WebP, maks 2MB. Boleh dilewati.</p>
            {avatarError && <p role="alert" className="error-text">{avatarError}</p>}

            {state.error && <p role="alert" className="error-text">{state.error}</p>}

            <input type="submit" value={pending ? 'Memproses...' : 'Buat Akun'} className="btn" disabled={pending} />
          </form>
        </div>
      </div>
    </>
  );
}
