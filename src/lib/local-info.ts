import fs from "node:fs";
import path from "node:path";

// 각 생활 정보 항목의 모양(데이터 구조) 정의
export type LocalInfoItem = {
  id: string;
  name: string;
  category: "행사" | "혜택";
  startDate: string;
  endDate: string;
  location: string;
  target: string;
  summary: string;
  description?: string;
  sourceUrl: string;
};

// local-info.json 파일 전체의 모양 정의
export type LocalInfoData = {
  updatedAt: string;
  source: string;
  isSample?: boolean;
  items: LocalInfoItem[];
};

// public/data/local-info.json 파일을 읽어오는 함수 (빌드 시점에 HTML에 바로 포함됨)
export function loadLocalInfo(): LocalInfoData {
  const filePath = path.join(
    process.cwd(),
    "public",
    "data",
    "local-info.json"
  );
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as LocalInfoData;
}

// id로 특정 행사/혜택 항목 1개 찾기
export function findLocalInfoById(id: string): LocalInfoItem | undefined {
  const data = loadLocalInfo();
  return data.items.find((item) => item.id === id);
}

// 날짜("2026-04-05")를 읽기 쉬운 한글("2026년 4월 5일")로 바꿔주는 함수
export function formatKoreanDate(dateText: string): string {
  const [year, month, day] = dateText.split("-").map(Number);
  if (!year || !month || !day) return dateText;
  return `${year}년 ${month}월 ${day}일`;
}

// 시작일과 종료일을 한 줄로 보기 좋게 합쳐주는 함수
export function formatPeriod(startDate: string, endDate: string): string {
  if (startDate === endDate) {
    return formatKoreanDate(startDate);
  }

  const [startYear, startMonth, startDay] = startDate.split("-").map(Number);
  const [endYear, endMonth, endDay] = endDate.split("-").map(Number);

  // 같은 해라면 뒷부분의 연도는 생략해서 더 깔끔하게 표시
  if (startYear === endYear) {
    return `${startYear}년 ${startMonth}월 ${startDay}일 ~ ${endMonth}월 ${endDay}일`;
  }

  return `${formatKoreanDate(startDate)} ~ ${formatKoreanDate(endDate)}`;
}
