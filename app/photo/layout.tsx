import LabHeader from '@/components/LabHeader';

export default function PhotoLabLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <LabHeader
        title="مختبر الصور"
        icon="📷"
        color="bg-cyan-600"
      />
      {children}
    </>
  );
}
