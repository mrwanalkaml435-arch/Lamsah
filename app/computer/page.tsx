'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';

type Step = {
  title: string;
  detail: string;
  binary?: string;
  binaryLabel?: string;
};

const EXAMPLES = ['print("مرحبا")', '2+3', 'print(7)', '5+5'];

function toBits(n: number, width = 8): string {
  return n.toString(2).padStart(width, '0');
}

// Builds CPU-execution steps for a tiny subset: print("...") or a+b
function buildSteps(code: string): Step[] | { error: string } {
  const clean = code.trim();

  const printMatch = clean.match(/^print\(\s*"([^"]*)"\s*\)$/);
  if (printMatch) {
    const text = printMatch[1];
    const steps: Step[] = [
      {
        title: '١. قراءة السطر',
        detail: `المعالج قرأ السطر: print("${text}") — طلب طباعة نص.`,
      },
    ];
    const charBits = Array.from(text).map((ch) => ({
      ch,
      code: ch.codePointAt(0)!,
    }));
    steps.push({
      title: '٢. تحويل الحروف لأرقام',
      detail:
        'الحاسوب مايفهم حروف — كل حرف له رقم (جدول ASCII/Unicode): ' +
        charBits.map((c) => `${c.ch}=${c.code}`).join('، '),
    });
    steps.push({
      title: '٣. تحويل الأرقام لصفر وواحد',
      detail: 'كل رقم يتحول لسلسلة من ٨ خانات (بايت):',
      binary: charBits
        .map((c) => toBits(c.code))
        .join(' '),
      binaryLabel: charBits.map((c) => `${c.ch}`).join(' '),
    });
    steps.push({
      title: '٤. تنفيذ: العرض على الشاشة',
      detail: `المعالج أرسل النتيجة لكارت الشاشة، والشاشة طلعت: "${text}"`,
    });
    return steps;
  }

  const mathMatch = clean.match(/^(\d+)\s*\+\s*(\d+)$/);
  if (mathMatch) {
    const a = parseInt(mathMatch[1], 10);
    const b = parseInt(mathMatch[2], 10);
    const sum = a + b;
    return [
      {
        title: '١. قراءة السطر',
        detail: `المعالج قرأ العملية: ${a} + ${b}`,
      },
      {
        title: '٢. تحميل الرقم الأول للذاكرة',
        detail: `الرقم ${a} يتحول لصفر وواحد ويتخزن في المعالج:`,
        binary: toBits(a),
        binaryLabel: `${a}`,
      },
      {
        title: '٣. تحميل الرقم الثاني',
        detail: `الرقم ${b} كذلك يدخل كنبضات كهربائية:`,
        binary: toBits(b),
        binaryLabel: `${b}`,
      },
      {
        title: '٤. الجمع داخل وحدة الحساب (ALU)',
        detail: `الدارات الكهربائية جمعت: ${toBits(a)} + ${toBits(b)} = ${toBits(sum)}`,
        binary: `${toBits(a)} + ${toBits(b)} = ${toBits(sum)}`,
        binaryLabel: `${a} + ${b} = ${sum}`,
      },
      {
        title: '٥. النتيجة جاهزة',
        detail: `المعالج طلّع النتيجة: ${sum} — وكل هذا صار في أقل من ميليون من الثانية!`,
      },
    ];
  }

  return {
    error:
      'ما فهمت السطر. جرّب: print("كلمة") أو عملية جمع مثل 2+3 — بأرقام إنجليزية.',
  };
}

export default function ComputerLab() {
  const [code, setCode] = useState('print("مرحبا")');
  const [stepIdx, setStepIdx] = useState(-1); // -1 = not started
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const result = useMemo(() => buildSteps(code), [code]);
  const steps = 'error' in result ? [] : result;
  const error = 'error' in result ? result.error : null;

  const reset = () => {
    if (timer.current) clearInterval(timer.current);
    setPlaying(false);
    setStepIdx(-1);
  };

  useEffect(() => {
    reset();
  }, [code]);

  useEffect(() => {
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  const play = () => {
    if (stepIdx >= steps.length - 1) {
      setStepIdx(0);
    } else {
      setStepIdx((s) => Math.min(s + 1, steps.length - 1));
    }
    setPlaying(true);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setStepIdx((s) => {
        if (s >= steps.length - 1) {
          if (timer.current) clearInterval(timer.current);
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 1600);
  };

  const visible = steps.slice(0, stepIdx + 1);
  const done = stepIdx >= steps.length - 1 && stepIdx >= 0;

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-16 pt-5">
      {/* Code input */}
      <section className="rounded-3xl border-2 border-orange-200 bg-card p-5">
        <h2 className="mb-3 text-lg font-extrabold text-orange-700">
          اكتب سطر برمجة صغير
        </h2>
        <div
          dir="ltr"
          className="flex items-center rounded-2xl border-2 border-input bg-muted/50 px-3 font-mono"
        >
          <span className="select-none text-muted-foreground">&gt;&nbsp;</span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="min-h-14 w-full bg-transparent font-mono text-lg outline-none"
            placeholder='print("hi") or 2+3'
            dir="ltr"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => setCode(ex)}
              dir="ltr"
              className={`rounded-full border-2 px-4 py-1.5 font-mono text-sm font-bold transition active:scale-95 ${
                code === ex
                  ? 'border-orange-500 bg-orange-500 text-white'
                  : 'border-orange-200 bg-orange-50 text-orange-800'
              }`}
            >
              {ex}
            </button>
          ))}
        </div>
        <div className="mt-4 flex gap-3">
          <button
            onClick={play}
            disabled={!!error || steps.length === 0}
            className="btn-big flex-1 bg-orange-500 text-white shadow-lg shadow-orange-500/30 disabled:opacity-40"
          >
            <Play className="h-5 w-5" />
            {done ? 'أعد التشغيل' : 'شغّل خطوة بخطوة'}
          </button>
          {stepIdx >= 0 && (
            <button
              onClick={reset}
              className="btn-big bg-secondary text-secondary-foreground"
              aria-label="إعادة"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          )}
        </div>
        {error && (
          <p className="mt-3 rounded-2xl bg-red-50 p-3 text-center text-sm font-bold text-red-700">
            {error}
          </p>
        )}
      </section>

      {/* Steps */}
      {visible.length > 0 && (
        <section className="mt-5 space-y-3">
          {visible.map((step, i) => (
            <div
              key={`${stepIdx}-${i}`}
              className="animate-fade-up rounded-3xl border-2 border-orange-200 bg-card p-5 shadow-sm"
            >
              <h3 className="font-extrabold text-orange-700">{step.title}</h3>
              <p className="mt-1 text-sm leading-7 text-foreground/80">
                {step.detail}
              </p>
              {step.binary && (
                <div className="mt-3 rounded-2xl bg-slate-900 p-3">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {step.binaryLabel}
                  </div>
                  <div dir="ltr" className="flex flex-wrap gap-1.5">
                    {step.binary.split(/\s+/).map((byte, bi) => (
                      <span key={bi} className="flex gap-0.5">
                        {byte.split('').map((b, bj) => (
                          <span
                            key={bj}
                            className={`bit-chip animate-bit-pop h-8 w-7 text-base ${
                              b === '1'
                                ? 'border-orange-400 bg-orange-400 text-slate-900'
                                : 'border-slate-600 bg-slate-800 text-slate-500'
                            }`}
                            style={{ animationDelay: `${(bi * 8 + bj) * 30}ms` }}
                          >
                            {b}
                          </span>
                        ))}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          {done && (
            <div className="animate-fade-up rounded-3xl bg-emerald-600 p-5 text-center text-white shadow-lg">
              <p className="text-lg font-extrabold">تم التنفيذ بنجاح ✔</p>
              <p className="mt-1 text-sm text-emerald-50">
                هكذا المعالج يشتغل: يقرأ، يحول لصفر وواحد، ينفذ، يطلع نتيجة.
              </p>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
