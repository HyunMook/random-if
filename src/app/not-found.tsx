import Link from "next/link";

export default function NotFound() {
  return <main className="mx-auto max-w-md space-y-4 px-4 py-12">
    <h1 className="font-display text-2xl">요청한 방송을 찾을 수 없어요.</h1>
    <Link href="/" className="font-bold underline">홈으로 돌아가기</Link>
  </main>;
}
