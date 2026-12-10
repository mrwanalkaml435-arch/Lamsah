'use client';

import { useEffect, useRef, useState } from 'react';
import { Smartphone, Send } from 'lucide-react';

type Phase = 'idle' | 'sending' | 'arrived';

export default function NetworkLab() {
  const [text, setText] = useState('اهلا');
  const [phase, setPhase] = useState<Phase>('idle');
  const [bitIdx, setBitIdx] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const bits = Array.from(text)
    .map((ch) => (ch.codePointAt(0) ?? 0).toString(2).padStart(8, '0'))
    .join(' ');

  const allBits = bits.replace(/ /g, '');
  const sending = phase === 'sending';

  const send = () => {
    if (!text.trim()) return;
    if (timer.current) clearInterval(timer.current);
    setPhase('sending');
    setBitIdx(0);
    let i = 0;
    timer.current = setInterval(() => {
      i += 1;
      setBitIdx(i);
      if (i >= allBits.length) {
        if (timer.current) clearInterval(timer.current);
        setPhase('arrived');
      }
    }, 90);
  };

  useEffect(() => {
    setPhase('idle');
    setBitIdx(0);
    if (timer.current) clearInterval(timer.current);
  }, [text]);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  const progress = allBits.length ? bitIdx / allBits.length : 0;

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-16 pt-5">
      {/* Message input */}
      <section className="rounded-3xl border-2 border-emerald-200 bg-card p-5">
        <h2 className="mb-3 text-lg font-extrabold text-emerald-700">
          اكتب رسالتك وأرسلها
        </h2>
        <div className="flex gap-2">
          <input
            value={text}
            maxLength={12}
            onChange={(e) => setText(e.target.value)}
            placeholder="اكتب هنا…"
            className="min-h-14 flex-1 rounded-2xl border-2 border-input bg-muted/50 px-4 text-lg outline-none focus:border-emerald-500"
          />
          <button
            onClick={send}
            disabled={!text.trim() || sending}
            className="btn-big bg-emerald-600 px-6 text-white shadow-lg shadow-emerald-600/30 disabled:opacity-40"
            aria-label="إرسال"
          >
            <Send className="h-5 w-5 -scale-x-100" />
          </button>
        </div>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          جرّب كلمة قصيرة (حتى ١٢ حرف)
        </p>
      </section>

      {/* Transmission */}
      {text.trim() && (
        <section className="mt-5 rounded-3xl border-2 border-emerald-200 bg-card p-5">
          <div className="flex items-center justify-between">
            {/* Sender phone */}
            <div className="flex flex-col items-center gap-1">
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-2xl shadow-md transition-all ${
                  sending || phase === 'arrived'
                    ? 'bg-emerald-600 text-white animate-pulse-ring'
                    : 'bg-secondary text-secondary-foreground'
                }`}
              >
                <Smartphone className="h-8 w-8" />
              </div>
              <span className="text-xs font-bold">جهازك</span>
            </div>

            {/* Wire */}
            <div className="relative mx-2 h-1.5 flex-1 rounded-full bg-slate-200">
              <div
                className="absolute inset-y-0 rounded-full bg-emerald-500 transition-all duration-100"
                style={{ width: `${progress * 100}%`, insetInlineStart: 0 }}
              />
              {sending && (
                <div
                  className="animate-packet absolute -top-3 flex h-8 w-12 items-center justify-center rounded-xl bg-emerald-600 font-mono text-xs font-extrabold text-white shadow-lg"
                  style={{ animationPlayState: 'running' }}
                >
                  {bitIdx > 0 ? allBits[bitIdx - 1] : ''}
                </div>
              )}
            </div>

            {/* Receiver phone */}
            <div className="flex flex-col items-center gap-1">
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-2xl shadow-md transition-all ${
                  phase === 'arrived'
                    ? 'bg-emerald-600 text-white animate-pulse-ring'
                    : 'bg-secondary text-secondary-foreground'
                }`}
              >
                <Smartphone className="h-8 w-8" />
              </div>
              <span className="text-xs font-bold">الجهاز الثاني</span>
            </div>
          </div>

          {/* Bits stream */}
          <div className="mt-5 rounded-2xl bg-slate-900 p-3" dir="ltr">
            <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              ما ينتقل في السلك فعلياً
            </div>
            <div className="flex flex-wrap gap-1">
              {allBits.split('').map((b, i) => (
                <span
                  key={i}
                  className={`bit-chip h-7 w-6 text-sm transition-all ${
                    i < bitIdx
                      ? b === '1'
                        ? 'border-emerald-400 bg-emerald-400 text-slate-900'
                        : 'border-slate-600 bg-slate-800 text-slate-400'
                      : 'border-slate-700 bg-slate-900 text-slate-700'
                  }`}
                >
                  {b}
                </span>
              ))}
            </div>
          </div>

          {/* Result */}
          {phase === 'arrived' && (
            <div className="mt-4 animate-fade-up rounded-2xl bg-emerald-600 p-4 text-center text-white">
              <p className="text-lg font-extrabold">وصلت الرسالة! 📩</p>
              <p className="mt-1 text-2xl font-extrabold">{text}</p>
              <p className="mt-2 text-sm leading-6 text-emerald-50">
                الجهاز الثاني قرأ الـ {allBits.length} نبضة كهربائية، رجّع حوّلها
                حروف، وطلعت نفس رسالتك بالضبط.
              </p>
            </div>
          )}

          {phase === 'idle' && (
            <p className="mt-4 text-center text-sm font-bold text-muted-foreground">
              ☝️ اضغط زر الإرسال وشوف رسالتك تتحول أرقام
            </p>
          )}
        </section>
      )}

      {/* Explanation */}
      <section className="mt-5 rounded-3xl bg-secondary/60 p-5">
        <h2 className="font-extrabold text-emerald-800">شلن تصل الرسالة؟</h2>
        <ol className="mt-2 space-y-2 text-sm leading-7 text-foreground/80">
          <li>١. كل حرف يتحول رقم (مثل ٢٣٥).</li>
          <li>٢. الرقم يتحول صفر وواحد.</li>
          <li>٣. الصفر والواحد يمشون كنبضات كهرباء أو موجات لاسلكية.</li>
          <li>٤. الجهاز الثاني يقرأ النبضات ويرجع يركّب الحروف.</li>
        </ol>
      </section>
    </main>
  );
}
