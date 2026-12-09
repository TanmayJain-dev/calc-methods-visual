import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Interactive Studio, IPU PYQs & Notes',
  description:
    'Interactive numerical method graphs, step-by-step hand calculations, 12 solved IPU PYQs (2022–2026), approved lecture notes, and timed 60-min / 3-hr practice exams for ES-201.',
  alternates: {
    canonical: '/studio',
  },
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
