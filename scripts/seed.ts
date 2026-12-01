import { sql } from "drizzle-orm";
import { db } from "../src/db";
import { formats, questionOptions, type Question } from "../src/db/schema";
import { scenes } from "../src/features/play/scenes";
import { countries, inactiveCountries } from "./countries";

const pick = (key: string, label: string, ...options: string[]): Question => ({ key, label, type: "pick", options });
const range = (label: string, min: number, max: number, suffix: string): Question =>
  ({ label, type: "range", min, max, suffix });

const seedFormats = [
  {
    id: "blind-date",
    title: "소개팅",
    description: scenes["blind-date"]!.description,
    questions: [
      pick("gender", "성별", "여", "남"),
      range("나이", 20, 99, "세"),
      pick("occupation", "직업", "공무원", "바리스타", "초등학교 교사", "간호사", "택시 기사", "웹 개발자",
        "반려견 미용사", "웨딩 사진작가", "은행원", "제빵사", "소방관", "라디오 작가",
        "가라테 선수", "씨름 선수", "피겨 스케이팅 코치", "야구 심판", "프로 바둑 기사", "치어리더",
        "장의사", "이혼 전문 변호사", "커플 매니저", "웨딩 플래너", "결혼식 사회자", "축가 가수",
        "마술사", "복화술사", "성우", "스턴트 배우", "공포 체험관 귀신 배우", "구단 마스코트 연기자",
        "해녀", "양봉가", "사육사", "매사냥꾼", "수의사", "말 조련사",
        "잠수사", "크레인 기사", "등대 관리원", "열차 기관사", "예인선 선장", "항공 관제사",
        "조향사", "소믈리에", "김치 연구원", "푸드 스타일리스트", "횟집 사장", "전통주 양조사",
        "사기꾼", "강도", "사립 탐정", "형사", "교도관", "법원 속기사",
        "타로 상담사", "무속인", "골동품 감정사", "문화재 수리공", "피아노 조율사", "목욕탕 세신사"),
      pick("nationality", "국적", ...countries),
      pick("hobby", "취미", "산책", "빵 굽기", "야구 직관", "새벽 수영", "중고 레코드 수집", "주말 텃밭 가꾸기"),
      pick("ideal_partner", "이상형", "잘 웃는 사람", "고양이를 좋아하는 사람", "매운 음식을 잘 먹는 사람",
        "같은 팀을 응원하는 사람", "아침 운동을 같이 할 사람"),
      pick("opening_mood", "첫마디 무드", "수줍게", "농담을 섞어서", "긴장해서 빠르게", "차분하게", "오랜 친구처럼"),
    ],
  },
  {
    id: "job-interview",
    title: "이직면접",
    description: scenes["job-interview"]!.description,
    questions: [
      pick("position", "지원 직무", "웹 개발자", "회계 담당자", "식품 연구원", "영업 담당자", "물류 관리자",
        "제품 디자이너", "영상 편집자", "고객 상담원", "채용 담당자", "통역사", "카피라이터", "품질 검사원",
        "가라테 사범", "복싱 코치", "프로 레슬러", "스포츠 해설위원", "승마 교관", "경마 기수",
        "쇼호스트", "기상 캐스터", "예능 자막 작가", "폴리 아티스트", "액션 배우", "방청객 진행 요원",
        "놀이공원 퍼레이드 단원", "방탈출 카페 직원", "노래방 기기 수리기사", "인형극 배우", "불꽃놀이 연출가", "카지노 딜러",
        "아이스크림 개발자", "라면 스프 연구원", "급식 조리사", "호텔 지배인", "펫시터", "수족관 아쿠아리스트",
        "분실물 센터 상담원", "위조지폐 감정원", "보험 조사원", "경호원", "보안 검색 요원", "금고 수리기사",
        "유품 정리사", "특수 청소원", "건물 외벽 청소원", "해충 방제 기사", "산업 잠수사", "풍력 발전기 정비사",
        "장난감 디자이너", "보드게임 기획자", "게임 테스터", "웹툰 편집자", "오디오북 낭독자", "공연 소품 제작자",
        "경매사", "보석 감정사", "시계 수리공", "악기 제작자", "한옥 목수", "영화 촬영지 섭외 담당자"),
      range("나이", 20, 99, "세"),
      range("경력(연차)", 0, 40, "년"),
      pick("previous_employer", "전 직장", "동네 서점", "게임 회사", "종합병원", "자동차 부품 공장", "지역 방송국", "호텔", "택배 물류센터"),
      pick("reason_for_leaving", "퇴사 사유", "새로운 직무에 도전하려고", "야근이 잦아서", "계약이 끝나서",
        "회사가 이전해서", "왕복 통근이 네 시간이라서", "맡고 있던 사업이 종료돼서"),
      { ...range("희망 연봉", 3000, 15000, "만 원"), step: 100 },
      pick("skill", "특기", "문서 정리", "동시통역", "엑셀 보고서 자동화", "고객 이름 기억하기",
        "복잡한 내용을 그림으로 설명하기", "긴 회의를 한 줄로 요약하기"),
    ],
  },
];

async function main() {
  const definitions = seedFormats.map(format => ({
    ...format,
    questions: format.questions.map(q => q.type === "pick" ? { key: q.key, label: q.label, type: q.type } : q),
  }));
  const choices = seedFormats.flatMap(format => format.questions.flatMap(question =>
    (question.options ?? []).map(value => ({
      formatId: format.id, questionKey: question.key!, value, isActive: true,
    }))));
  choices.push(...inactiveCountries.map(value => ({
    formatId: "blind-date", questionKey: "nationality", value, isActive: false,
  })));
  await db.batch([db.insert(formats).values(definitions).onConflictDoUpdate({
    target: formats.id,
    set: {
      title: sql`excluded.title`,
      description: sql`excluded.description`,
      // Preserve the pre-migration snapshot while older app deployments still read it.
      // New draws and validation exclusively use question_options.
      questions: sql`(
        select jsonb_agg(q || coalesce((
          select jsonb_build_object('options', old->'options')
          from jsonb_array_elements(${formats.questions}) old
          where old->>'key' = q->>'key' and old ? 'options' limit 1
        ), '{}'::jsonb) order by ord)
        from jsonb_array_elements(excluded.questions) with ordinality as items(q, ord)
      )`,
    },
  }), db.insert(questionOptions).values(choices).onConflictDoNothing()]);
  process.stdout.write("포맷 2개 시드 완료\n");
}

main().catch(() => {
  process.stderr.write("포맷 시드 실패. DB 연결과 테이블 상태를 확인하세요.\n");
  process.exitCode = 1;
});
