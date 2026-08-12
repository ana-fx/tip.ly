'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { pixelFont } from '@/lib/fonts';
import { PUBLIC_API_URL, type Donation } from '@/lib/dashboard-data';
import { formatRupiah } from '@/lib/format';

const POLL_INTERVAL_MS = 4000;
const ALERT_DURATION_MS = 6000;

interface OverlayWidgetProps {
  token: string;
}

// Widget OBS browser source: polling terus-menerus untuk donasi lunas baru
// dan menampilkannya satu per satu sebagai alert animasi. Latar belakang
// harus transparan (bukan hitam) karena ini dikomposit di atas video stream,
// bukan ditampilkan sebagai halaman biasa.
export function OverlayWidget({ token }: OverlayWidgetProps) {
  const [current, setCurrent] = useState<Donation | null>(null);
  const queueRef = useRef<Donation[]>([]);
  const sinceRef = useRef(new Date().toISOString());

  useEffect(() => {
    let cancelled = false;

    const poll = async () => {
      try {
        const response = await fetch(
          `${PUBLIC_API_URL}/api/overlay/${token}/donations?since=${encodeURIComponent(sinceRef.current)}`,
          { cache: 'no-store' }
        );
        if (!response.ok || cancelled) return;

        const donations = (await response.json()) as Donation[];
        if (donations.length > 0) {
          sinceRef.current = donations[donations.length - 1].createdAt;
          queueRef.current.push(...donations);
        }
      } catch {
        // Koneksi putus sesaat itu wajar untuk widget yang jalan lama di OBS —
        // biarkan saja, polling berikutnya akan coba lagi.
      }
    };

    const interval = setInterval(poll, POLL_INTERVAL_MS);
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

  return (
    <div className={`flex min-h-screen items-center justify-center bg-transparent p-8 ${pixelFont.className}`}>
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
