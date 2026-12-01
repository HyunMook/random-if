import { sql } from "drizzle-orm";
import { db } from "../src/db";
import { formats, type Question } from "../src/db/schema";
import { scenes } from "../src/features/play/scenes";

const pick = (label: string, ...options: string[]): Question => ({ label, type: "pick", options });
const range = (label: string, min: number, max: number, suffix: string): Question =>
  ({ label, type: "range", min, max, suffix });

const seedFormats = [
  {
    id: "blind-date",
    title: "소개팅",
    description: scenes["blind-date"]!.description,
    questions: [
      pick("성별", "여", "남"),
      range("나이", 20, 99, "세"),
      pick("직업", "공무원", "바리스타", "은퇴한 악당", "우주비행사", "용 조련사"),
      pick("국적", "한국", "브라질", "아이슬란드", "달나라"),
      pick("취미", "산책", "빵 굽기", "비둘기 통역", "구름 감정"),
      pick("이상형", "잘 웃는 사람", "시간 여행자", "고양이 집사", "매운맛 고수"),
      pick("첫마디 무드", "수줍게", "뉴스 속보처럼", "비장하게", "홈쇼핑처럼"),
    ],
  },
  {
    id: "job-interview",
    title: "이직면접",
    description: scenes["job-interview"]!.description,
    questions: [
      pick("지원 직무", "개발자", "회계 담당", "행성 관리자", "꿈 편집자"),
      range("나이", 20, 99, "세"),
      range("경력(연차)", 0, 40, "년"),
      pick("전 직장", "동네 서점", "게임 회사", "용궁 우체국", "마왕성 인사팀"),
      pick("퇴사 사유", "새로운 도전", "야근 과다", "성의 주인이 바뀜", "예언이 빗나감"),
      range("희망 연봉", 3000, 15000, "만 원"),
      pick("특기", "문서 정리", "동시통역", "순간이동", "월요일 길들이기"),
    ],
  },
];

async function main() {
  await db.insert(formats).values(seedFormats).onConflictDoUpdate({
    target: formats.id,
    set: {
      title: sql`excluded.title`,
      description: sql`excluded.description`,
      questions: sql`excluded.questions`,
    },
  });
  process.stdout.write("포맷 2개 시드 완료\n");
}

main().catch(() => {
  process.stderr.write("포맷 시드 실패. DB 연결과 테이블 상태를 확인하세요.\n");
  process.exitCode = 1;
});
