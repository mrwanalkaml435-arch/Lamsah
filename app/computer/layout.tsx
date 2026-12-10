import LabHeader from '@/components/LabHeader';

export default function ComputerLabLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <LabHeader title="مختبر الحاسوب" icon="🖥️" color="bg-orange-500" />
      {children}
    </>
  );
}
