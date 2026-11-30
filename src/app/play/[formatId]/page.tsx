import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getFormats } from "@/lib/formats";
import { PlaySession } from "@/features/play/PlaySession";

async function Studio({ params }: PageProps<"/play/[formatId]">) {
  const [{ formatId }, formats] = await Promise.all([params, getFormats()]);
  const format = formats.find(f => f.id === formatId);
  if (!format) notFound();
  return <PlaySession key={format.id} format={format} />;
}

export default function Page(props: PageProps<"/play/[formatId]">) {
  return <main className="mx-auto w-full max-w-md px-4 py-8">
    <Suspense fallback={<p>스튜디오를 여는 중…</p>}><Studio {...props} /></Suspense>
  </main>;
}
