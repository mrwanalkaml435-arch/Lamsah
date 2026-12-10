import Link from 'next/link';

export default function LabHeader({
  title,
  icon,
  color,
}: {
  title: string;
  icon: string;
  color: string;
}) {
  return (
    <header
      className={`sticky top-0 z-20 flex items-center gap-3 border-b bg-card/95 px-4 py-3 backdrop-blur`}
    >
      <Link
        href="/"
        aria-label="رجوع للرئيسية"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-xl font-bold text-secondary-foreground transition active:scale-90"
      >
        ›
      </Link>
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${color} text-xl text-white shadow`}
      >
        {icon}
      </span>
      <h1 className="text-xl font-extrabold">{title}</h1>
    </header>
  );
}
