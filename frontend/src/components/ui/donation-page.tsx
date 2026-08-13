'use client';

import { useActionState, useEffect, useState } from 'react';
import Script from 'next/script';
import { Heart, User as UserIcon } from 'lucide-react';
import { pixelFont } from '@/lib/fonts';
import { GoalProgressBar } from '@/components/ui/goal-progress-bar';
import type { DonateState } from '@/app/[username]/actions';

const QUICK_AMOUNTS = [10000, 20000, 50000, 100000];

const PINK_SHADOW = { textShadow: '2px 2px 0px #ff00ff' };

const SNAP_JS_SRC =
  process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === 'true'
    ? 'https://app.midtrans.com/snap/snap.js'
    : 'https://app.sandbox.midtrans.com/snap/snap.js';

type SnapResult = { order_id: string };

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        options: {
          onSuccess?: (result: SnapResult) => void;
          onPending?: (result: SnapResult) => void;
          onError?: (result: SnapResult) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

interface DonationPageProps {
  displayName: string;
  username: string;
  avatarUrl: string | null;
  donateAction: (prevState: DonateState, formData: FormData) => Promise<DonateState>;
  goalAmount?: number;
  goalLabel?: string;
  goalProgress?: number;
}

type PaymentResult = 'success' | 'pending' | 'error' | null;

export default function DonationPage({
  displayName,
  username,
  avatarUrl,
  donateAction,
  goalAmount = 0,
  goalLabel = '',
  goalProgress = 0,
}: DonationPageProps) {
  const [state, formAction, pending] = useActionState(donateAction, {});
  const [amount, setAmount] = useState<string>('');
  const [paymentResult, setPaymentResult] = useState<PaymentResult>(null);

  useEffect(() => {
    if (!state.snapToken || !window.snap) return;

    window.snap.pay(state.snapToken, {
      onSuccess: () => setPaymentResult('success'),
      onPending: () => setPaymentResult('pending'),
      onError: () => setPaymentResult('error'),
      onClose: () => {
        // User menutup popup tanpa menyelesaikan pembayaran — biarkan mereka
        // di form supaya bisa coba lagi, jangan dianggap gagal permanen.
      },
    });
  }, [state.snapToken]);

  return (
    <div className={`flex min-h-screen justify-center bg-black px-5 py-10 text-white ${pixelFont.className}`}>
      <Script src={SNAP_JS_SRC} data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY} strategy="afterInteractive" />

      <div className="relative w-full max-w-[460px] border-2 border-white/20 p-8">
        <span className="absolute -top-0.5 -left-0.5 h-[22px] w-[22px] border-t-4 border-l-4 border-white/50" />
        <span className="absolute -top-0.5 -right-0.5 h-[22px] w-[22px] border-t-4 border-r-4 border-white/50" />
        <span className="absolute -bottom-0.5 -left-0.5 h-[22px] w-[22px] border-b-4 border-l-4 border-white/50" />
        <span className="absolute -bottom-0.5 -right-0.5 h-[22px] w-[22px] border-b-4 border-r-4 border-white/50" />

        <div className="mb-7 flex flex-col items-center text-center">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarUrl} alt={displayName} className="mb-3.5 h-16 w-16 border-2 border-white/20 object-cover" />
          ) : (
            <div className="mb-3.5 flex h-16 w-16 items-center justify-center border-2 border-white/20 text-slate-500">
              <UserIcon size={24} />
            </div>
          )}
          <h1 className="mb-1.5 text-base" style={PINK_SHADOW}>
            {displayName}
          </h1>
          <span className="text-[10px] text-cyan-300">tip.ly/{username}</span>
        </div>

        <GoalProgressBar label={goalLabel} amount={goalAmount} progress={goalProgress} className="mb-6" />

        {paymentResult === 'success' && (
          <div className="py-5 text-center">
            <h2 className="mb-3 text-base" style={PINK_SHADOW}>
              Terima kasih!
            </h2>
            <p className="text-[11px] leading-relaxed text-slate-300">
              Pembayaran dukunganmu untuk {displayName} berhasil. Sampai jumpa di stream berikutnya!
            </p>
          </div>
        )}

        {paymentResult === 'pending' && (
          <div className="py-5 text-center">
            <h2 className="mb-3 text-base" style={PINK_SHADOW}>
              Menunggu pembayaran
            </h2>
            <p className="text-[11px] leading-relaxed text-slate-300">
              Dukunganmu tercatat dan menunggu konfirmasi pembayaran (misalnya transfer bank/VA). Selesaikan
              pembayaran sesuai instruksi yang diberikan.
            </p>
          </div>
        )}

        {paymentResult === 'error' && (
          <div className="py-5 text-center">
            <h2 className="mb-3 text-base" style={PINK_SHADOW}>
              Pembayaran gagal
            </h2>
            <p className="mb-4 text-[11px] leading-relaxed text-slate-300">
              Terjadi masalah saat memproses pembayaran. Coba kirim dukungan lagi.
            </p>
            <button
              type="button"
              onClick={() => setPaymentResult(null)}
              className="border-2 border-white px-4 py-2 text-[10px] hover:bg-white hover:text-black"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {paymentResult === null && (
          <form action={formAction} className="flex flex-col">
            <label htmlFor="donorName" className="mb-1.5 text-[9px] text-slate-400">
              Nama (opsional)
            </label>
            <div className="mb-4 flex h-11 items-center border-2 border-white/20 bg-white/5 px-3.5 transition-colors focus-within:border-cyan-300 focus-within:bg-white/10">
              <input
                key={state.donorName ?? 'donorName-initial'}
                id="donorName"
                type="text"
                name="donorName"
                placeholder="Anonim"
                defaultValue={state.donorName ?? ''}
                maxLength={40}
                className="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
              />
            </div>

            <label className="mb-1.5 text-[9px] text-slate-400">Nominal dukungan</label>
            <div className="mb-4 grid grid-cols-2 gap-2">
              {QUICK_AMOUNTS.map((value) => {
                const active = amount === String(value);
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setAmount(String(value))}
                    className={`border-2 py-2.5 text-[10px] transition-colors ${
                      active
                        ? 'border-cyan-300 bg-cyan-300/10 text-cyan-300'
                        : 'border-white/20 text-slate-300 hover:border-cyan-300'
                    }`}
                  >
                    Rp {value.toLocaleString('id-ID')}
                  </button>
                );
              })}
            </div>
            <div className="mb-4 flex h-11 items-center border-2 border-white/20 bg-white/5 px-3.5 transition-colors focus-within:border-cyan-300 focus-within:bg-white/10">
              <input
                type="number"
                name="amount"
                placeholder="Nominal lainnya"
                min={1000}
                step={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
              />
            </div>

            <label htmlFor="message" className="mb-1.5 text-[9px] text-slate-400">
              Pesan (opsional)
            </label>
            <textarea
              key={state.message ?? 'message-initial'}
              id="message"
              name="message"
              placeholder="Semangat terus!"
              defaultValue={state.message ?? ''}
              maxLength={200}
              className="mb-4 min-h-[70px] resize-y border-2 border-white/20 bg-white/5 p-3 text-xs text-white outline-none transition-colors placeholder:text-slate-500 focus:border-cyan-300 focus:bg-white/10"
            />

            {state.error && (
              <p role="alert" className="mb-3 text-[10px] leading-relaxed text-red-400">
                {state.error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="flex h-12 items-center justify-center gap-2 border-2 border-white bg-fuchsia-800 text-[10px] uppercase text-white transition-colors hover:bg-white hover:text-black disabled:cursor-default disabled:opacity-50"
            >
              <Heart size={14} />
              {pending ? 'Memproses...' : 'Kirim Dukungan'}
            </button>

            <p className="mt-4 text-center text-[9px] leading-relaxed text-slate-500">
              Pembayaran diproses aman lewat Midtrans.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
