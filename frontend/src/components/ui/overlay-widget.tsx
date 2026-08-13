'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { pixelFont } from '@/lib/fonts';
import { PUBLIC_API_URL, type Donation, type AlertPosition } from '@/lib/dashboard-data';
import { formatRupiah } from '@/lib/format';
import { GoalProgressBar } from '@/components/ui/goal-progress-bar';

const POLL_INTERVAL_MS = 4000;
const ALERT_DURATION_MS = 12000;
const CONFIG_POLL_INTERVAL_MS = 15000;
const MAX_QUEUE_LENGTH = 20;

// Cursors persist to localStorage so a browser-source reload (OBS's
// "Shutdown source when not visible", a manual refresh) resumes polling from
// where it left off instead of silently skipping every donation that
// happened while the page was unloaded — an in-memory-only cursor loses
// those permanently rather than just showing them late.
function loadSince(token: string, key: string): string {
  if (typeof window === 'undefined') return new Date().toISOString();
  try {
    return localStorage.getItem(`overlay:${token}:${key}`) ?? new Date().toISOString();
  } catch {
    return new Date().toISOString();
  }
}

function saveSince(token: string, key: string, value: string) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`overlay:${token}:${key}`, value);
  } catch {
    // localStorage bisa gagal (mode privat, quota penuh) — bukan fatal, cursor cuma tidak ke-persist.
  }
}

interface OverlayWidgetProps {
  token: string;
}

type OverlayConfig = {
  alertPosition: AlertPosition;
  goalAmount: number;
  goalLabel: string;
  goalProgress: number;
};

// Posisi pojok supaya alert tidak menutupi game/konten yang sedang
// ditampilkan — bukan cuma "center" yang mengganggu gameplay.
const POSITION_CLASSES: Record<AlertPosition, string> = {
  center: 'items-center justify-center',
  'top-left': 'items-start justify-start',
  'top-right': 'items-start justify-end',
  'bottom-left': 'items-end justify-start',
  'bottom-right': 'items-end justify-end',
};

// Widget OBS browser source: polling terus-menerus untuk donasi lunas baru
// dan menampilkannya satu per satu sebagai alert animasi. Latar belakang
// harus transparan (bukan hitam) karena ini dikomposit di atas video stream,
// bukan ditampilkan sebagai halaman biasa.
export function OverlayWidget({ token }: OverlayWidgetProps) {
  const [current, setCurrent] = useState<Donation | null>(null);
  const [config, setConfig] = useState<OverlayConfig | null>(null);
  const queueRef = useRef<Donation[]>([]);
  const sinceRef = useRef(loadSince(token, 'since'));
  const sinceReplayRef = useRef(loadSince(token, 'sinceReplay'));

  // Progress bar milestone & posisi alert: dipoll lebih jarang dari alert
  // donasi karena datanya tidak seurgent, dan berdiri sendiri (bukan bagian
  // dari antrian alert) supaya progress bar selalu terlihat persisten di
  // layar, bukan cuma sekilas.
  useEffect(() => {
    let cancelled = false;

    const pollConfig = async () => {
      try {
        const response = await fetch(`${PUBLIC_API_URL}/api/overlay/${token}/config`, { cache: 'no-store' });
        if (!response.ok || cancelled) return;
        setConfig((await response.json()) as OverlayConfig);
      } catch {
        // sama seperti polling donasi: koneksi putus sesaat itu wajar, biarkan saja.
      }
    };

    pollConfig();
    const interval = setInterval(pollConfig, CONFIG_POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [token]);

  useEffect(() => {
    let cancelled = false;
    // Guards against overlapping requests on the same path: if a fetch takes
    // longer than POLL_INTERVAL_MS (slow network), the next tick would
    // otherwise fire again with the same stale `since`, get the same rows
    // back, and double-push them into the queue — showing one donation twice.
    const donationsFetching = { current: false };
    const replaysFetching = { current: false };

    // Two independent cursors: new paid donations, and donations the creator
    // asked to see again (via the "Tampilkan lagi" button on their dashboard).
    // Kept separate so replaying an old donation doesn't disturb the cursor
    // that tracks which new donations have already been shown.
    const poll = async (path: string, storageKey: string, sinceRef: { current: string }, fetchingRef: { current: boolean }) => {
      if (fetchingRef.current) return;
      fetchingRef.current = true;
      try {
        const response = await fetch(
          `${PUBLIC_API_URL}${path}?since=${encodeURIComponent(sinceRef.current)}`,
          { cache: 'no-store' }
        );
        if (!response.ok || cancelled) return;

        const donations = (await response.json()) as Donation[];
        if (donations.length > 0) {
          sinceRef.current = donations[donations.length - 1].createdAt;
          saveSince(token, storageKey, sinceRef.current);
          queueRef.current.push(...donations);
          if (queueRef.current.length > MAX_QUEUE_LENGTH) {
            // A donation burst/raid shouldn't leave a backlog of stale
            // alerts trailing minutes behind real time — keep the freshest.
            queueRef.current = queueRef.current.slice(-MAX_QUEUE_LENGTH);
          }
        }
      } catch {
        // Koneksi putus sesaat itu wajar untuk widget yang jalan lama di OBS —
        // biarkan saja, polling berikutnya akan coba lagi.
      } finally {
        fetchingRef.current = false;
      }
    };

    const interval = setInterval(() => {
      poll(`/api/overlay/${token}/donations`, 'since', sinceRef, donationsFetching);
      poll(`/api/overlay/${token}/replays`, 'sinceReplay', sinceReplayRef, replaysFetching);
    }, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [token]);

  useEffect(() => {
    if (current) return;

    const showNext = () => {
      const next = queueRef.current.shift();
      if (next) setCurrent(next);
    };

    showNext();
    const interval = setInterval(showNext, 500);
    return () => clearInterval(interval);
  }, [current]);

  useEffect(() => {
    if (!current) return;
    const timeout = setTimeout(() => setCurrent(null), ALERT_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [current]);

  const positionClasses = POSITION_CLASSES[config?.alertPosition ?? 'center'];

  return (
    <div className={`relative flex min-h-screen ${positionClasses} bg-transparent p-8 ${pixelFont.className}`}>
      {config && config.goalAmount > 0 && (
        <div className="absolute bottom-6 left-6 w-96 bg-black/80">
          <GoalProgressBar label={config.goalLabel} amount={config.goalAmount} progress={config.goalProgress} />
        </div>
      )}

      <AnimatePresence>
        {current && (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="max-w-md border-2 border-white bg-black/90 p-6 text-center text-white"
            style={{ boxShadow: '4px 4px 0px #ff00ff' }}
          >
            <div className="mb-2 flex items-center justify-center gap-2">
              <Heart className="h-5 w-5 text-fuchsia-400" />
              <span className="text-sm" style={{ textShadow: '2px 2px 0px #ff00ff' }}>
                {current.donorName}
              </span>
            </div>
            <p className="text-lg text-cyan-300">{formatRupiah(current.amount)}</p>
            {current.message && (
              <p className="mt-3 text-[11px] leading-relaxed text-slate-200">{current.message}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
