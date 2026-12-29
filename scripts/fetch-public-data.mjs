import fs from "node:fs";
import path from "node:path";

// 프로젝트 루트 경로와 저장할 JSON 파일 위치
const ROOT_DIR = process.cwd();
const ENV_PATH = path.join(ROOT_DIR, ".env.local");
const DATA_PATH = path.join(ROOT_DIR, "public", "data", "local-info.json");

// .env.local 파일에서 환경변수 읽기 (GitHub Actions에서는 process.env 값을 우선 사용)
function loadApiKey() {
  if (process.env.PUBLIC_DATA_API_KEY) {
    return process.env.PUBLIC_DATA_API_KEY.trim();
  }

  if (!fs.existsSync(ENV_PATH)) {
    throw new Error(".env.local 파일을 찾을 수 없습니다.");
  }

  const lines = fs.readFileSync(ENV_PATH, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;

    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    if (key === "PUBLIC_DATA_API_KEY") {
      return value;
    }
  }

  throw new Error(".env.local 안에 PUBLIC_DATA_API_KEY가 없습니다.");
}

// 앞쪽 기호(○, -), 줄바꿈(\r, \n), 구분자(||)와 불필요한 공백을 깔끔하게 정리
function cleanText(value, fallback = "") {
  if (!value || typeof value !== "string") return fallback;
  return value
    .replace(/\r\n|\r|\n/g, " ")
    .replace(/\|\|/g, " · ")
    .replace(/(^|\s)[○●▪ㆍ]\s*/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// 오늘 날짜를 한국 시간 기준 YYYY-MM-DD 문자열로 반환
function getTodayKst() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
  }).format(new Date());
}

// API 응답 항목 1개를 우리 사이트(local-info.json) 형식으로 변환
function toLocalInfoItem(row) {
  const period = cleanText(row["신청기한"], "상시신청");
  const locationParts = [
    cleanText(row["소관기관명"]),
    cleanText(row["접수기관"] || row["부서명"]),
  ].filter(Boolean);

  const summary =
    cleanText(row["서비스목적요약"]) ||
    cleanText(row["지원내용"]) ||
    "자세한 내용은 공식 안내 페이지를 확인해 주세요.";

  const detailLines = [
    cleanText(row["지원내용"]) ? `지원 내용: ${cleanText(row["지원내용"])}` : "",
    cleanText(row["선정기준"]) ? `선정 기준: ${cleanText(row["선정기준"])}` : "",
    cleanText(row["신청방법"]) ? `신청 방법: ${cleanText(row["신청방법"])}` : "",
    cleanText(row["전화문의"]) ? `문의: ${cleanText(row["전화문의"])}` : "",
  ].filter(Boolean);

  return {
    id: `gov24-${row["서비스ID"]}`,
    name: cleanText(row["서비스명"], "공공서비스 혜택"),
    category: "혜택",
    startDate: period,
    endDate: period,
    location: locationParts.join(" · ") || "성남시",
    target: cleanText(row["지원대상"], "세부 대상은 공식 안내 참고"),
    summary,
    description: detailLines.join("\n\n") || summary,
    sourceUrl: cleanText(row["상세조회URL"], "#"),
  };
}

async function main() {
  const rawKey = loadApiKey();
  if (!rawKey || rawKey.includes("여기에_")) {
    throw new Error("PUBLIC_DATA_API_KEY에 실제 공공데이터포털 인증키를 입력해 주세요.");
  }

  // Encoding 키와 Decoding 키 모두 정상 동작하도록 한 번만 인코딩
  const serviceKey = encodeURIComponent(
    rawKey.includes("%") ? decodeURIComponent(rawKey) : rawKey
  );

  const query = [
    "page=1",
    "perPage=50",
    `${encodeURIComponent("cond[소관기관명::LIKE]")}=${encodeURIComponent("성남")}`,
    `serviceKey=${serviceKey}`,
  ].join("&");

  const url = `https://api.odcloud.kr/api/gov24/v3/serviceList?${query}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`공공데이터 API 호출 실패 (HTTP ${response.status})`);
  }

  const json = await response.json();
  const rows = Array.isArray(json.data) ? json.data : [];

  if (rows.length === 0) {
    throw new Error("가져온 성남시 공공서비스 데이터가 0건입니다.");
  }

  // 많이 찾는 혜택이 위로 오도록 조회수 높은 순으로 정렬
  rows.sort((a, b) => Number(b["조회수"] || 0) - Number(a["조회수"] || 0));
  const benefitItems = rows.map(toLocalInfoItem);

  // 기존 행사(축제) 샘플 항목은 유지하고, 혜택 항목만 실제 공공데이터로 교체
  let existingEvents = [];
  if (fs.existsSync(DATA_PATH)) {
    const existing = JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
    existingEvents = (existing.items || []).filter(
      (item) => item.category === "행사"
    );
  }

  const nextData = {
    updatedAt: getTodayKst(),
    source: "공공데이터포털 · 행정안전부 대한민국 공공서비스(혜택) 정보",
    isSample: false,
    items: [...existingEvents, ...benefitItems],
  };

  fs.mkdirSync(path.dirname(DATA_PATH), { recursive: true });
  fs.writeFileSync(DATA_PATH, JSON.stringify(nextData, null, 2) + "\n", "utf-8");

  console.log(
    `완료: 성남시 공공서비스 혜택 ${benefitItems.length}건 저장 (기존 행사 ${existingEvents.length}건 유지)`
  );
}

main().catch((error) => {
  console.error("에러:", error.message);
  process.exit(1);
});
