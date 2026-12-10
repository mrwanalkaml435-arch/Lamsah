import LabHeader from '@/components/LabHeader';

export default function NetworkLabLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <LabHeader title="مختبر الشبكات" icon="📡" color="bg-emerald-600" />
      {children}
    </>
  );
}
