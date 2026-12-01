import type { Metadata } from "next";
import Link from "next/link";
import { Black_Han_Sans, Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const blackHan = Black_Han_Sans({
  variable: "--font-black-han",
  weight: "400",
  subsets: ["latin"],
  preload: false,
});

const notoKr = Noto_Sans_KR({
  variable: "--font-noto-kr",
  weight: ["400", "700", "900"],
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "Random IF · 만약 내가 랜덤으로 정해진다면?",
  description: "소개팅 상대와 면접 지원자의 프로필이 하나씩 공개됩니다. 다음 정보에 맞춰 즉흥 연기를 이어 가세요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${blackHan.variable} ${notoKr.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b-4 border-ink bg-paper">
          <nav aria-label="주 메뉴" className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="font-display text-2xl">Random <span className="rounded-md bg-ink px-1.5 text-cap-yellow">IF</span></Link>
            <Link href="/feed" className="font-bold">플레이 피드</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
