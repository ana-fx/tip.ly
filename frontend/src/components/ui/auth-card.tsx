'use client';

import { useState, useActionState } from 'react';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { pixelFont } from '@/lib/fonts';

export type SignInState = {
  error?: string;
  email?: string;
};

export type SignUpState = {
  error?: string;
  email?: string;
  sent?: boolean;
};

interface AuthCardProps {
  signInAction: (prevState: SignInState, formData: FormData) => Promise<SignInState>;
  signUpAction: (prevState: SignUpState, formData: FormData) => Promise<SignUpState>;
}

export default function AuthCard({ signInAction, signUpAction }: AuthCardProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [signInState, signInFormAction, signInPending] = useActionState(signInAction, {});
  const [signUpState, signUpFormAction, signUpPending] = useActionState(signUpAction, {});

  return (
    <>
      <style>{`
        .auth-card-page {
          --color-bg: #000;
          --color-fg: #fff;
          --color-accent: #ff00ff;
          --color-accent-dark: #8b008b;
          --color-focus: #22d3ee;
          --color-focus-soft: rgba(34, 211, 238, 0.06);
          --color-error: #f87171;
          --color-text-muted: #64748b;
          --color-text-subtle: #94a3b8;
          --color-text-slate: #cbd5e1;
          --color-border: rgba(255, 255, 255, 0.15);
          --color-border-strong: rgba(255, 255, 255, 0.55);
          --color-surface: rgba(255, 255, 255, 0.05);
          --color-surface-focus: rgba(255, 255, 255, 0.08);
        }

        .auth-card-page * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .auth-card-page {
          background: var(--color-bg);
          min-height: 100dvh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .auth-card-page .container {
          position: relative;
          width: 100%;
          max-width: 900px;
          height: 580px;
          background: var(--color-bg);
          border: 2px solid var(--color-border);
          overflow: hidden;
        }

        .auth-card-page .forms-container {
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
        }

        .auth-card-page .signin-signup {
          position: absolute;
          top: 50%;
          transform: translate(-50%, -50%);
          left: 75%;
          width: 50%;
          transition: 1s 0.7s ease-in-out;
          display: grid;
          grid-template-columns: 1fr;
          z-index: 5;
        }

        .auth-card-page form {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 0 3.5rem;
          transition: all 0.2s 0.7s;
          overflow: hidden;
          grid-column: 1 / 2;
          grid-row: 1 / 2;
        }

        .auth-card-page form.sign-up-form {
          opacity: 0;
          z-index: 1;
        }

        .auth-card-page form.sign-in-form {
          z-index: 2;
        }

        .auth-card-page .title {
          font-size: 1.2rem;
          color: var(--color-fg);
          margin-bottom: 18px;
          text-shadow: 2px 2px 0px var(--color-accent);
        }

        .auth-card-page .input-field {
          max-width: 380px;
          width: 100%;
          background-color: var(--color-surface);
          border: 2px solid var(--color-border);
          margin: 10px 0;
          height: 50px;
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0 1rem;
          position: relative;
          transition: 0.3s;
        }

        .auth-card-page .input-field:focus-within {
          background-color: var(--color-surface-focus);
          border-color: var(--color-focus);
        }

        .auth-card-page .input-field .input-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: var(--color-text-subtle);
          transition: color 0.3s;
        }

        .auth-card-page .input-field:focus-within .input-icon {
          color: var(--color-focus);
        }

        .auth-card-page .input-field input {
          background: none;
          outline: none;
          border: none;
          line-height: 1;
          font-size: 0.6rem;
          color: var(--color-fg);
          width: 100%;
          min-width: 0;
        }

        .auth-card-page .input-field input::placeholder {
          color: var(--color-text-muted);
        }

        .auth-card-page .input-field .toggle-visibility {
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

        .auth-card-page .input-field .toggle-visibility:hover {
          color: var(--color-focus);
        }

        .auth-card-page .btn {
          width: 150px;
          background-color: var(--color-bg);
          border: 2px solid var(--color-fg);
          outline: none;
          height: 46px;
          color: var(--color-fg);
          text-transform: uppercase;
          margin: 12px 0;
          cursor: pointer;
          transition: 0.3s;
          font-size: 0.6rem;
        }

        .auth-card-page .btn:hover {
          background-color: var(--color-fg);
          color: var(--color-bg);
        }

        .auth-card-page .btn:disabled {
          opacity: 0.5;
          cursor: default;
        }

        .auth-card-page .panels-container {
          position: absolute;
          height: 100%;
          width: 100%;
          top: 0;
          left: 0;
          display: grid;
          grid-template-columns: repeat(2, 1fr);
        }

        .auth-card-page .panel {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          justify-content: space-around;
          text-align: center;
          z-index: 6;
        }

        .auth-card-page .left-panel {
          pointer-events: all;
          padding: 3rem 17% 2rem 12%;
        }

        .auth-card-page .right-panel {
          pointer-events: none;
          padding: 3rem 12% 2rem 17%;
        }

        .auth-card-page .corner-deco {
          position: absolute;
          width: 22px;
          height: 22px;
          border: 4px solid var(--color-border-strong);
          z-index: 7;
          opacity: 0;
          transition: opacity 0.3s ease-in-out;
        }

        .auth-card-page .left-panel .corner-deco {
          opacity: 1;
        }

        .auth-card-page .container.sign-up-mode .left-panel .corner-deco {
          opacity: 0;
        }

        .auth-card-page .container.sign-up-mode .right-panel .corner-deco {
          opacity: 1;
        }

        .auth-card-page .corner-tl {
          top: 14px;
          left: 14px;
          border-right: none;
          border-bottom: none;
        }

        .auth-card-page .corner-tr {
          top: 14px;
          right: 14px;
          border-left: none;
          border-bottom: none;
        }

        .auth-card-page .corner-bl {
          bottom: 14px;
          left: 14px;
          border-right: none;
          border-top: none;
        }

        .auth-card-page .corner-br {
          bottom: 14px;
          right: 14px;
          border-left: none;
          border-top: none;
        }

        .auth-card-page .panel .content {
          color: var(--color-fg);
          transition: transform 0.9s ease-in-out;
          transition-delay: 0.6s;
        }

        .auth-card-page .panel h3 {
          line-height: 1.4;
          font-size: 0.9rem;
          margin-bottom: 14px;
          text-shadow: 2px 2px 0px var(--color-accent);
        }

        .auth-card-page .panel p {
          font-size: 0.55rem;
          line-height: 1.6;
          padding: 0.7rem 0;
          color: var(--color-text-slate);
        }

        .auth-card-page .btn.transparent {
          margin: 0;
          background: none;
          border: 2px solid var(--color-fg);
          width: 130px;
          height: 41px;
          font-size: 0.55rem;
        }

        .auth-card-page .btn.transparent:hover {
          background: var(--color-fg);
          color: var(--color-bg);
        }

        .auth-card-page .right-panel .content {
          transform: translateX(800px);
        }

        .auth-card-page .container.sign-up-mode .left-panel .content {
          transform: translateX(-800px);
        }

        .auth-card-page .container.sign-up-mode .signin-signup {
          left: 25%;
        }

        .auth-card-page .container.sign-up-mode form.sign-up-form {
          opacity: 1;
          z-index: 2;
        }

        .auth-card-page .container.sign-up-mode form.sign-in-form {
          opacity: 0;
          z-index: 1;
        }

        .auth-card-page .container.sign-up-mode .right-panel .content {
          transform: translateX(0%);
        }

        .auth-card-page .container.sign-up-mode .left-panel {
          pointer-events: none;
        }

        .auth-card-page .container.sign-up-mode .right-panel {
          pointer-events: all;
        }

        .auth-card-page .container:before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 50%;
          height: 100%;
          background: var(--color-accent-dark);
          transition: transform 0.9s ease-in-out;
          z-index: 6;
        }

        .auth-card-page .container.sign-up-mode:before {
          transform: translateX(100%);
        }

        .auth-card-page .error-text {
          width: 100%;
          max-width: 380px;
          color: var(--color-error);
          font-size: 0.55rem;
          line-height: 1.5;
          margin-top: -2px;
        }

        .auth-card-page .sent-text {
          width: 100%;
          max-width: 380px;
          color: var(--color-text-slate);
          font-size: 0.6rem;
          line-height: 1.8;
          text-align: center;
        }

        @media (max-width: 870px) {
          .auth-card-page .container {
            min-height: 800px;
            height: 100vh;
          }
          .auth-card-page .signin-signup {
            width: 100%;
            top: 5%;
            transform: translate(-50%, 0);
            transition: 1s 0.8s ease-in-out;
          }
          .auth-card-page .signin-signup,
          .auth-card-page .container.sign-up-mode .signin-signup {
            left: 50%;
          }
          .auth-card-page .panels-container {
            grid-template-columns: 1fr;
            grid-template-rows: 1fr 1fr;
          }
          .auth-card-page .panel {
            flex-direction: row;
            justify-content: space-around;
            align-items: center;
            padding: 2.5rem 8%;
            grid-column: 1 / 2;
          }
          .auth-card-page .right-panel,
          .auth-card-page .left-panel {
            grid-row: 2 / 3;
          }
          .auth-card-page .panel .content {
            padding-right: 15%;
            transition: transform 0.9s ease-in-out;
            transition-delay: 0.8s;
          }
          .auth-card-page .panel h3 {
            font-size: 0.75rem;
          }
          .auth-card-page .panel p {
            font-size: 0.5rem;
            padding: 0.5rem 0;
          }
          .auth-card-page .btn.transparent {
            width: 110px;
            height: 35px;
            font-size: 0.5rem;
          }
          .auth-card-page .container:before,
          .auth-card-page .container.sign-up-mode:before {
            width: 100%;
            height: 45%;
            top: initial;
            left: 0;
            bottom: 0;
            transform: none;
          }
          .auth-card-page .panel .content {
            transform: none;
            opacity: 1;
            transition: opacity 0.5s ease-in-out;
            transition-delay: 0.5s;
          }
          .auth-card-page .right-panel .content {
            opacity: 0;
          }
          .auth-card-page .container.sign-up-mode .left-panel .content {
            opacity: 0;
          }
          .auth-card-page .container.sign-up-mode .right-panel .content {
            opacity: 1;
          }
        }

        @media (max-width: 570px) {
          .auth-card-page form {
            padding: 0 1.5rem;
          }
          .auth-card-page .panel .content {
            padding: 0.5rem 1rem;
          }
        }
      `}</style>

      <div className={`auth-card-page ${pixelFont.className}`}>
        <div className={`container${isSignUp ? ' sign-up-mode' : ''}`}>
          <div className="forms-container">
            <div className="signin-signup">
              {/* Sign In Form */}
              <form className="sign-in-form" action={signInFormAction}>
                <h2 className="title">Masuk</h2>
                <div className="input-field">
                  <span className="input-icon"><Mail size={16} /></span>
                  <input
                    key={signInState.email ?? 'signin-email-initial'}
                    type="email"
                    name="email"
                    placeholder="Email"
                    defaultValue={signInState.email ?? ''}
                    required
                  />
                </div>
                <div className="input-field">
                  <span className="input-icon"><Lock size={16} /></span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Kata sandi"
                    required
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
                {signInState.error && <p role="alert" className="error-text">{signInState.error}</p>}
                <input type="submit" value={signInPending ? 'Memproses...' : 'Masuk'} className="btn solid" disabled={signInPending} />
              </form>

              {/* Sign Up Form */}
              <form className="sign-up-form" action={signUpFormAction}>
                <h2 className="title">Daftar</h2>
                {signUpState.sent ? (
                  <p className="sent-text">
                    Cek email <strong>{signUpState.email}</strong> untuk link verifikasi dan lanjutkan pendaftaran.
                  </p>
                ) : (
                  <>
                    <div className="input-field">
                      <span className="input-icon"><Mail size={16} /></span>
                      <input
                        key={signUpState.email ?? 'signup-email-initial'}
                        type="email"
                        name="email"
                        placeholder="Email"
                        defaultValue={signUpState.email ?? ''}
                        required
                      />
                    </div>
                    {signUpState.error && <p role="alert" className="error-text">{signUpState.error}</p>}
                    <input type="submit" value={signUpPending ? 'Memproses...' : 'Daftar'} className="btn" disabled={signUpPending} />
                  </>
                )}
              </form>
            </div>
          </div>

          <div className="panels-container">
            <div className="panel left-panel">
              <span className="corner-deco corner-tl" aria-hidden="true" />
              <span className="corner-deco corner-tr" aria-hidden="true" />
              <span className="corner-deco corner-bl" aria-hidden="true" />
              <span className="corner-deco corner-br" aria-hidden="true" />
              <div className="content">
                <h3>Baru di sini?</h3>
                <p>Gabung sekarang dan mulai dukung kreator favoritmu. Buat akun hanya dalam beberapa detik!</p>
                <button type="button" className="btn transparent" onClick={() => setIsSignUp(true)}>
                  Daftar
                </button>
              </div>
            </div>

            <div className="panel right-panel">
              <span className="corner-deco corner-tl" aria-hidden="true" />
              <span className="corner-deco corner-tr" aria-hidden="true" />
              <span className="corner-deco corner-bl" aria-hidden="true" />
              <span className="corner-deco corner-br" aria-hidden="true" />
              <div className="content">
                <h3>Sudah punya akun?</h3>
                <p>Selamat datang kembali! Masuk untuk melanjutkan perjalananmu.</p>
                <button type="button" className="btn transparent" onClick={() => setIsSignUp(false)}>
                  Masuk
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}