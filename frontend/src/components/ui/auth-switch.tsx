'use client';

import React, { useState, useActionState } from 'react';
import { Mail, Lock, User } from 'lucide-react';

export type SignInState = {
  error?: string;
  email?: string;
};

export type SignUpState = {
  error?: string;
  username?: string;
  email?: string;
};

interface AuthSwitchProps {
  signInAction: (prevState: SignInState, formData: FormData) => Promise<SignInState>;
  signUpAction: (prevState: SignUpState, formData: FormData) => Promise<SignUpState>;
}

export default function AuthSwitch({ signInAction, signUpAction }: AuthSwitchProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [signInState, signInFormAction, signInPending] = useActionState(signInAction, {});
  const [signUpState, signUpFormAction, signUpPending] = useActionState(signUpAction, {});

  return (
    <>
      <style>{`
        .auth-switch-page * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .auth-switch-page {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100dvh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .auth-switch-page .container {
          position: relative;
          width: 100%;
          max-width: 900px;
          height: 550px;
          background: white;
          border-radius: 20px;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.2);
          overflow: hidden;
        }

        .auth-switch-page .forms-container {
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
        }

        .auth-switch-page .signin-signup {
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

        .auth-switch-page form {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 0 5rem;
          transition: all 0.2s 0.7s;
          overflow: hidden;
          grid-column: 1 / 2;
          grid-row: 1 / 2;
        }

        .auth-switch-page form.sign-up-form {
          opacity: 0;
          z-index: 1;
        }

        .auth-switch-page form.sign-in-form {
          z-index: 2;
        }

        .auth-switch-page .title {
          font-size: 2.2rem;
          color: #444;
          margin-bottom: 10px;
          font-weight: 700;
        }

        .auth-switch-page .input-field {
          max-width: 380px;
          width: 100%;
          background-color: #f0f0f0;
          margin: 10px 0;
          height: 55px;
          border-radius: 55px;
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0 1.35rem;
          position: relative;
          transition: 0.3s;
        }

        .auth-switch-page .input-field:focus-within {
          background-color: #e8e8e8;
          box-shadow: 0 0 0 2px #667eea;
        }

        .auth-switch-page .input-field .input-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: #888;
          transition: color 0.3s;
        }

        .auth-switch-page .input-field:focus-within .input-icon {
          color: #667eea;
        }

        .auth-switch-page .input-field input {
          background: none;
          outline: none;
          border: none;
          line-height: 1;
          font-weight: 500;
          font-size: 1rem;
          color: #333;
          width: 100%;
          min-width: 0;
        }

        .auth-switch-page .input-field input::placeholder {
          color: #aaa;
          font-weight: 400;
        }

        .auth-switch-page .btn {
          width: 150px;
          background-color: #667eea;
          border: none;
          outline: none;
          height: 49px;
          border-radius: 49px;
          color: #fff;
          text-transform: uppercase;
          font-weight: 600;
          margin: 10px 0;
          cursor: pointer;
          transition: 0.5s;
          font-size: 0.9rem;
        }

        .auth-switch-page .btn:hover {
          background-color: #5568d3;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
        }

        .auth-switch-page .panels-container {
          position: absolute;
          height: 100%;
          width: 100%;
          top: 0;
          left: 0;
          display: grid;
          grid-template-columns: repeat(2, 1fr);
        }

        .auth-switch-page .panel {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          justify-content: space-around;
          text-align: center;
          z-index: 6;
        }

        .auth-switch-page .left-panel {
          pointer-events: all;
          padding: 3rem 17% 2rem 12%;
        }

        .auth-switch-page .right-panel {
          pointer-events: none;
          padding: 3rem 12% 2rem 17%;
        }

        .auth-switch-page .panel .content {
          color: #fff;
          transition: transform 0.9s ease-in-out;
          transition-delay: 0.6s;
        }

        .auth-switch-page .panel h3 {
          font-weight: 600;
          line-height: 1;
          font-size: 1.5rem;
          margin-bottom: 10px;
        }

        .auth-switch-page .panel p {
          font-size: 0.95rem;
          padding: 0.7rem 0;
        }

        .auth-switch-page .btn.transparent {
          margin: 0;
          background: none;
          border: 2px solid #fff;
          width: 130px;
          height: 41px;
          font-weight: 600;
          font-size: 0.8rem;
        }

        .auth-switch-page .btn.transparent:hover {
          background: rgba(255, 255, 255, 0.1);
          transform: translateY(-2px);
        }

        .auth-switch-page .right-panel .content {
          transform: translateX(800px);
        }

        .auth-switch-page .container.sign-up-mode:before {
          transform: translate(100%, -50%);
          right: 52%;
        }

        .auth-switch-page .container.sign-up-mode .left-panel .content {
          transform: translateX(-800px);
        }

        .auth-switch-page .container.sign-up-mode .signin-signup {
          left: 25%;
        }

        .auth-switch-page .container.sign-up-mode form.sign-up-form {
          opacity: 1;
          z-index: 2;
        }

        .auth-switch-page .container.sign-up-mode form.sign-in-form {
          opacity: 0;
          z-index: 1;
        }

        .auth-switch-page .container.sign-up-mode .right-panel .content {
          transform: translateX(0%);
        }

        .auth-switch-page .container.sign-up-mode .left-panel {
          pointer-events: none;
        }

        .auth-switch-page .container.sign-up-mode .right-panel {
          pointer-events: all;
        }

        .auth-switch-page .container:before {
          content: "";
          position: absolute;
          height: 2000px;
          width: 2000px;
          top: -10%;
          right: 48%;
          transform: translateY(-50%);
          background: linear-gradient(-45deg, #667eea 0%, #764ba2 100%);
          transition: 1.8s ease-in-out;
          border-radius: 50%;
          z-index: 6;
        }

        .auth-switch-page .divider {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          width: 100%;
          max-width: 380px;
          margin: 14px 0;
          color: #aaa;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .auth-switch-page .divider::before,
        .auth-switch-page .divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: #e6e6e6;
        }

        .auth-switch-page .google-btn {
          width: 100%;
          max-width: 380px;
          height: 52px;
          border-radius: 52px;
          border: 1.5px solid #e2e2e2;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.65rem;
          font-weight: 600;
          font-size: 0.9rem;
          color: #444;
          cursor: pointer;
          transition: 0.25s;
        }

        .auth-switch-page .google-btn:hover {
          border-color: #667eea;
          background: #f6f7ff;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(102, 126, 234, 0.18);
        }

        .auth-switch-page .error-text {
          width: 100%;
          max-width: 380px;
          color: #d33;
          font-size: 0.85rem;
          margin-top: -4px;
        }

        @media (max-width: 870px) {
          .auth-switch-page .container {
            min-height: 800px;
            height: 100vh;
          }
          .auth-switch-page .signin-signup {
            width: 100%;
            top: 95%;
            transform: translate(-50%, -100%);
            transition: 1s 0.8s ease-in-out;
          }
          .auth-switch-page .signin-signup,
          .auth-switch-page .container.sign-up-mode .signin-signup {
            left: 50%;
          }
          .auth-switch-page .panels-container {
            grid-template-columns: 1fr;
            grid-template-rows: 1fr 2fr 1fr;
          }
          .auth-switch-page .panel {
            flex-direction: row;
            justify-content: space-around;
            align-items: center;
            padding: 2.5rem 8%;
            grid-column: 1 / 2;
          }
          .auth-switch-page .right-panel {
            grid-row: 3 / 4;
          }
          .auth-switch-page .left-panel {
            grid-row: 1 / 2;
          }
          .auth-switch-page .panel .content {
            padding-right: 15%;
            transition: transform 0.9s ease-in-out;
            transition-delay: 0.8s;
          }
          .auth-switch-page .panel h3 {
            font-size: 1.2rem;
          }
          .auth-switch-page .panel p {
            font-size: 0.7rem;
            padding: 0.5rem 0;
          }
          .auth-switch-page .btn.transparent {
            width: 110px;
            height: 35px;
            font-size: 0.7rem;
          }
          .auth-switch-page .container:before {
            width: 1500px;
            height: 1500px;
            transform: translateX(-50%);
            left: 30%;
            bottom: 68%;
            right: initial;
            top: initial;
            transition: 2s ease-in-out;
          }
          .auth-switch-page .container.sign-up-mode:before {
            transform: translate(-50%, 100%);
            bottom: 32%;
            right: initial;
          }
          .auth-switch-page .container.sign-up-mode .left-panel .content {
            transform: translateY(-300px);
          }
          .auth-switch-page .container.sign-up-mode .right-panel .content {
            transform: translateY(0px);
          }
          .auth-switch-page .right-panel .content {
            transform: translateY(300px);
          }
          .auth-switch-page .container.sign-up-mode .signin-signup {
            top: 5%;
            transform: translate(-50%, 0);
          }
        }

        @media (max-width: 570px) {
          .auth-switch-page form {
            padding: 0 1.5rem;
          }
          .auth-switch-page .panel .content {
            padding: 0.5rem 1rem;
          }
        }
      `}</style>

      <div className="auth-switch-page">
        <div className={`container${isSignUp ? ' sign-up-mode' : ''}`}>
          <div className="forms-container">
            <div className="signin-signup">
              {/* Sign In Form */}
              <form className="sign-in-form" action={signInFormAction}>
                <h2 className="title">Sign in</h2>
                <div className="input-field">
                  <span className="input-icon"><Mail size={18} /></span>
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
                  <span className="input-icon"><Lock size={18} /></span>
                  <input type="password" name="password" placeholder="Password" required />
                </div>
                {signInState.error && <p role="alert" className="error-text">{signInState.error}</p>}
                <input type="submit" value={signInPending ? 'Signing in...' : 'Login'} className="btn solid" disabled={signInPending} />
                <div className="divider"><span>or</span></div>
                <GoogleButton />
              </form>

              {/* Sign Up Form */}
              <form className="sign-up-form" action={signUpFormAction}>
                <h2 className="title">Sign up</h2>
                <div className="input-field">
                  <span className="input-icon"><User size={18} /></span>
                  <input
                    key={signUpState.username ?? 'signup-username-initial'}
                    type="text"
                    name="username"
                    placeholder="Username"
                    defaultValue={signUpState.username ?? ''}
                    required
                  />
                </div>
                <div className="input-field">
                  <span className="input-icon"><Mail size={18} /></span>
                  <input
                    key={signUpState.email ?? 'signup-email-initial'}
                    type="email"
                    name="email"
                    placeholder="Email"
                    defaultValue={signUpState.email ?? ''}
                    required
                  />
                </div>
                <div className="input-field">
                  <span className="input-icon"><Lock size={18} /></span>
                  <input type="password" name="password" placeholder="Password" required minLength={8} />
                </div>
                {signUpState.error && <p role="alert" className="error-text">{signUpState.error}</p>}
                <input type="submit" value={signUpPending ? 'Signing up...' : 'Sign up'} className="btn" disabled={signUpPending} />
                <div className="divider"><span>or</span></div>
                <GoogleButton />
              </form>
            </div>
          </div>

          <div className="panels-container">
            <div className="panel left-panel">
              <div className="content">
                <h3>New here?</h3>
                <p>Join us today and discover a world of possibilities. Create your account in seconds!</p>
                <button type="button" className="btn transparent" onClick={() => setIsSignUp(true)}>
                  Sign up
                </button>
              </div>
            </div>

            <div className="panel right-panel">
              <div className="content">
                <h3>One of us?</h3>
                <p>Welcome back! Sign in to continue your journey with us.</p>
                <button type="button" className="btn transparent" onClick={() => setIsSignUp(false)}>
                  Sign in
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function GoogleButton() {
  return (
    <button type="button" className="google-btn">
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-2.641-.21-5.236-.611-7.743z" />
        <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
        <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.022 35.026 44 30.038 44 24c0-2.641-.21-5.236-.611-7.743z" />
      </svg>
      Continue with Google
    </button>
  );
}
