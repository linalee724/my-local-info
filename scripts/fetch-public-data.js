const fs = require("fs");
const path = require("path");

const PUBLIC_DATA_ENDPOINT = "https://api.odcloud.kr/api/gov24/v3/serviceList";
const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";
const DATA_FILE_PATH = path.join(process.cwd(), "public", "data", "local-info.json");

function getTodayDate() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
  }).format(new Date());
}

function includesKeyword(item, keyword) {
  const fields = [
    item["서비스명"],
    item["서비스목적요약"],
    item["지원대상"],
    item["소관기관명"],
  ];

  return fields.some(
    (field) => typeof field === "string" && field.includes(keyword)
  );
}

function filterItems(items) {
  const seongnamItems = items.filter((item) => includesKeyword(item, "성남"));
  if (seongnamItems.length > 0) {
    return seongnamItems;
  }

  const gyeonggiItems = items.filter((item) => includesKeyword(item, "경기"));
  if (gyeonggiItems.length > 0) {
    return gyeonggiItems;
  }

  return items;
}

function readExistingData() {
  if (!fs.existsSync(DATA_FILE_PATH)) {
    return { isArrayFormat: false, raw: { updatedAt: getTodayDate(), items: [] }, items: [] };
  }

  const content = fs.readFileSync(DATA_FILE_PATH, "utf-8");
  const parsed = JSON.parse(content);

  if (Array.isArray(parsed)) {
    return { isArrayFormat: true, raw: parsed, items: parsed };
  }

  const items = Array.isArray(parsed.items) ? parsed.items : [];
  return { isArrayFormat: false, raw: parsed, items };
}

function parseGeminiJson(text) {
  const withoutFences = text
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();

  const match = withoutFences.match(/\{[\s\S]*\}/);
  if (!match) {
    throw new Error("Gemini 응답에서 JSON 객체를 찾지 못했습니다.");
  }

  const parsed = JSON.parse(match[0]);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Gemini 응답이 올바른 JSON 객체가 아닙니다.");
  }

  return parsed;
}

async function fetchPublicServices(apiKey) {
  const serviceKey = encodeURIComponent(
    apiKey.includes("%") ? decodeURIComponent(apiKey) : apiKey
  );

  const url = `${PUBLIC_DATA_ENDPOINT}?page=1&perPage=20&returnType=JSON&serviceKey=${serviceKey}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`공공데이터 API 호출 실패 (HTTP ${response.status})`);
  }

  const result = await response.json();
  if (!Array.isArray(result.data)) {
    throw new Error("공공데이터 API 응답에 data 배열이 없습니다.");
  }

  return result.data;
}

async function formatWithGemini(apiKey, rawItem, today) {
  const prompt = [
    "아래 공공데이터 1건을 분석해서 JSON 객체로 변환해줘. 형식:",
    "{id: 숫자, name: 서비스명, category: '행사' 또는 '혜택', startDate: 'YYYY-MM-DD', endDate: 'YYYY-MM-DD', location: 장소 또는 기관명, target: 지원대상, summary: 한줄요약, link: 상세URL}",
    "category는 내용을 보고 행사/축제면 '행사', 지원금/서비스면 '혜택'으로 판단해.",
    `startDate가 없으면 오늘 날짜(${today}), endDate가 없으면 '상시'로 넣어.`,
    "반드시 JSON 객체만 출력해. 다른 텍스트 없이.",
    "",
    JSON.stringify(rawItem, null, 2),
  ].join("\n");

  const response = await fetch(
    `${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API 호출 실패 (HTTP ${response.status})`);
  }

  const result = await response.json();
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Gemini API 응답 텍스트가 비어 있습니다.");
  }

  return parseGeminiJson(text);
}

async function main() {
  const publicDataApiKey = process.env.PUBLIC_DATA_API_KEY;
  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (!publicDataApiKey) {
    throw new Error("환경변수 PUBLIC_DATA_API_KEY가 설정되어 있지 않습니다.");
  }

  // [1단계] 공공데이터포털 API에서 데이터 가져오기 및 지역 우선 필터링
  const fetchedItems = await fetchPublicServices(publicDataApiKey);
  const filteredItems = filterItems(fetchedItems);

  // [2단계] 기존 local-info.json과 비교 (name 기준 중복 제거)
  const existing = readExistingData();
  const existingNames = new Set(
    existing.items
      .map((item) => (typeof item.name === "string" ? item.name.trim() : ""))
      .filter(Boolean)
  );

  const newCandidates = filteredItems.filter((item) => {
    const name = typeof item["서비스명"] === "string" ? item["서비스명"].trim() : "";
    return name && !existingNames.has(name);
  });

  if (newCandidates.length === 0) {
    console.log("새로운 데이터가 없습니다");
    return;
  }

  if (!geminiApiKey) {
    throw new Error("환경변수 GEMINI_API_KEY가 설정되어 있지 않습니다.");
  }

  // [3단계] Gemini AI로 새 항목 1개만 가공
  const today = getTodayDate();
  const formattedItem = await formatWithGemini(
    geminiApiKey,
    newCandidates[0],
    today
  );

  // [4단계] 기존 데이터에 추가하여 저장
  const updatedItems = [...existing.items, formattedItem];
  const nextOutput = existing.isArrayFormat
    ? updatedItems
    : {
        ...existing.raw,
        updatedAt: today,
        items: updatedItems,
      };

  fs.mkdirSync(path.dirname(DATA_FILE_PATH), { recursive: true });
  fs.writeFileSync(
    DATA_FILE_PATH,
    JSON.stringify(nextOutput, null, 2) + "\n",
    "utf-8"
  );

  console.log(`새 공공서비스 1건 추가 완료: ${formattedItem.name || ""}`);
}

main().catch((error) => {
  console.error("오류 발생 (기존 local-info.json 유지):", error.message);
  process.exit(1);
});
