import Link from 'next/link';
import { ImageIcon, Cpu, Wifi, Ruler } from 'lucide-react';

const labs = [
  {
    href: '/photo',
    title: 'مختبر الصور',
    subtitle: 'ارفع صورة واضغط على أي نقطة… شووش الحاسوب يشوفها؟',
    desc: 'الألوان، الأرقام الثنائية، والتكبير',
    icon: ImageIcon,
    color: 'bg-cyan-600',
    soft: 'bg-cyan-50 border-cyan-200',
  },
  {
    href: '/computer',
    title: 'مختبر الحاسوب',
    subtitle: 'اكتب سطر برمجة صغير وشوف المعالج ينفذه خطوة بخطوة',
    desc: 'من الكود إلى الصفر والواحد',
    icon: Cpu,
    color: 'bg-orange-500',
    soft: 'bg-orange-50 border-orange-200',
  },
  {
    href: '/network',
    title: 'مختبر الشبكات',
    subtitle: 'اكتب رسالة وشوفها تتحول أرقاماً وتسافر لجهاز ثاني',
    desc: 'كيف تسافر الرسائل؟',
    icon: Wifi,
    color: 'bg-emerald-600',
    soft: 'bg-emerald-50 border-emerald-200',
  },
  {
    href: null,
    title: 'رياضيات الواقع',
    subtitle: 'صور أي شي، باب، طاولة، شارع، ونحسب لك مساحته ومسافته ومعادلته. حول الرياضيات من كتاب لواقع.',
    desc: 'قريباً',
    icon: Ruler,
    color: 'bg-slate-400',
    soft: 'bg-slate-100 border-slate-200',
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-4 pb-16 pt-10">
      <header className="animate-fade-up text-center">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary text-4xl shadow-lg shadow-primary/30">
          <span aria-hidden>☝️</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
          لَمْسَاحَة
        </h1>
        <p className="mt-1 text-lg font-bold text-accent">مُعَمِّلُ النَّظَرِيَّة</p>
        <p className="mx-auto mt-4 max-w-md text-balance text-base leading-7 text-muted-foreground">
          النظرية صعبة لما تقرأها بس. هنا تلمسها بيدك: اضغط، اسحب، جرّب —
          وافهم كيف الحاسوب والشبكة والرياضيات تشتغل من جوا.
        </p>
        <p className="mt-3 inline-block rounded-full bg-secondary px-4 py-1 text-sm font-bold text-secondary-foreground">
          بدون تسجيل — المس وجرّب على طول
        </p>
      </header>

      <section className="mt-10 grid gap-4">
        {labs.map((lab, i) => {
          const isSoon = lab.href === null;
          const inner = (
            <span
              className={`lab-card animate-fade-up group flex items-center gap-4 p-5 ${lab.soft} ${
                isSoon ? 'opacity-70' : 'hover:shadow-lg hover:-translate-y-0.5'
              }`}
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <span
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${lab.color} text-white shadow-md`}
              >
                <lab.icon className="h-8 w-8" strokeWidth={2.2} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-xl font-extrabold text-foreground">
                    {lab.title}
                  </span>
                  {isSoon && (
                    <span className="rounded-full bg-slate-500 px-3 py-0.5 text-xs font-bold text-white">
                      قريباً
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block text-sm leading-6 text-muted-foreground">
                  {lab.subtitle}
                </span>
                {!isSoon && (
                  <span className="mt-1 inline-block rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-bold text-foreground/70">
                    {lab.desc}
                  </span>
                )}
              </span>
              {!isSoon && (
                <span className="shrink-0 text-2xl text-foreground/30 transition-transform group-hover:-translate-x-1">
                  ‹
                </span>
              )}
            </span>
          );
          return isSoon ? (
            <div key={i} className="cursor-not-allowed">
              {inner}
            </div>
          ) : (
            <Link key={i} href={lab.href as string} className="block">
              {inner}
            </Link>
          );
        })}
      </section>

      <footer className="mt-12 text-center text-sm text-muted-foreground">
        صُنع للمتعلّمين الفضوليين — كل شيء يشتغل داخل جهازك مباشرة
      </footer>
    </main>
  );
}
