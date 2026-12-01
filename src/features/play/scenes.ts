export const scenes: Record<string, { profile: string; opening: string; description: string } | undefined> = {
  "blind-date": {
    profile: "소개팅 상대",
    opening: "안녕하세요! 말씀 많이 들었어요.",
    description: "맞은편에 앉은 사람의 프로필을 하나씩 열어 보며 소개팅을 이어 가세요.",
  },
  "job-interview": {
    profile: "지원자",
    opening: "어서 오세요. 이력서 잘 봤습니다.",
    description: "당신은 면접관입니다. 지원자의 이력을 하나씩 보며 질문을 이어 가세요.",
  },
};
