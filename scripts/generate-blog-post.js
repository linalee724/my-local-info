const fs = require("fs");
const path = require("path");

const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";
const DATA_FILE_PATH = path.join(
  process.cwd(),
  "public",
  "data",
  "local-info.json"
);
const POSTS_DIR = path.join(process.cwd(), "src", "content", "posts");

function getTodayDate() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
  }).format(new Date());
}

function readLatestItem() {
  if (!fs.existsSync(DATA_FILE_PATH)) {
    throw new Error("public/data/local-info.json 파일을 찾을 수 없습니다.");
  }

  const parsed = JSON.parse(fs.readFileSync(DATA_FILE_PATH, "utf-8"));
  const items = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed.items)
      ? parsed.items
      : [];

  if (items.length === 0) {
    throw new Error("local-info.json에 공공서비스 항목이 없습니다.");
  }

  return items[items.length - 1];
}

function hasExistingPostForName(name) {
  if (!name || !fs.existsSync(POSTS_DIR)) {
    return false;
  }

  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith(".md"));

  return files.some((file) => {
    const content = fs.readFileSync(path.join(POSTS_DIR, file), "utf-8");
    return content.includes(name);
  });
}

function extractPostAndFilename(rawText, today) {
  let cleaned = rawText.trim();

  // 전체가 코드블록(```markdown ... ```)으로 감싸져 있는 경우 제거
  const fencedMatch = cleaned.match(/^```[a-zA-Z]*\s*\n([\s\S]*?)\n```$/);
  if (fencedMatch) {
    cleaned = fencedMatch[1].trim();
  }

  const filenameRegex = /^FILENAME:\s*([^\r\n]+)\s*$/im;
  const filenameMatch = cleaned.match(filenameRegex);

  let rawFileName = filenameMatch
    ? filenameMatch[1].trim()
    : `${today}-local-service`;

  // 앞쪽 frontmatter 시작(---) 이전의 불필요한 텍스트가 있으면 제거
  const bodyWithoutFilename = cleaned.replace(filenameRegex, "").trim();
  const frontmatterStart = bodyWithoutFilename.indexOf("---");
  const markdownContent =
    frontmatterStart >= 0
      ? bodyWithoutFilename.slice(frontmatterStart).trim()
      : bodyWithoutFilename;

  // 파일명 안전하게 정리 (영문 소문자, 숫자, 하이픈만 허용)
  rawFileName = rawFileName.replace(/\.md$/i, "");
  const safeBaseName = rawFileName
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  const finalFileName = safeBaseName.endsWith(".md")
    ? safeBaseName
    : `${safeBaseName || `${today}-local-service`}.md`;

  if (!markdownContent.startsWith("---")) {
    throw new Error("Gemini 응답에서 frontmatter(---) 형식을 찾지 못했습니다.");
  }

  return { markdownContent, finalFileName };
}

async function generateBlogPost(apiKey, item, today) {
  const prompt = [
    "아래 공공서비스 정보를 바탕으로 블로그 글을 작성해줘.",
    "",
    `정보: ${JSON.stringify(item, null, 2)}`,
    "",
    "아래 형식으로 출력해줘. 반드시 이 형식만 출력하고 다른 텍스트는 없이:",
    "---",
    "title: (친근하고 흥미로운 제목)",
    `date: ${today}`,
    "summary: (한 줄 요약)",
    "category: 정보",
    "tags: [태그1, 태그2, 태그3]",
    "---",
    "",
    "(본문: 800자 이상, 친근한 블로그 톤, 추천 이유 3가지 포함, 신청 방법 안내)",
    "",
    `마지막 줄에 FILENAME: ${today}-keyword 형식으로 파일명도 출력해줘. 키워드는 영문으로.`,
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

  return text;
}

async function main() {
  const geminiApiKey = process.env.GEMINI_API_KEY;

  // [1단계] 최신 공공서비스 데이터 확인 및 중복 체크
  const latestItem = readLatestItem();
  const itemName =
    typeof latestItem.name === "string" ? latestItem.name.trim() : "";

  if (!itemName) {
    throw new Error("최신 항목에 name 필드가 없습니다.");
  }

  if (hasExistingPostForName(itemName)) {
    console.log("이미 작성된 글입니다");
    return;
  }

  if (!geminiApiKey) {
    throw new Error("환경변수 GEMINI_API_KEY가 설정되어 있지 않습니다.");
  }

  // [2단계] Gemini AI로 블로그 글 생성
  const today = getTodayDate();
  const rawOutput = await generateBlogPost(geminiApiKey, latestItem, today);
  const { markdownContent, finalFileName } = extractPostAndFilename(
    rawOutput,
    today
  );

  // [3단계] 파일 저장 (기존 파일은 덮어쓰지 않고 유지)
  fs.mkdirSync(POSTS_DIR, { recursive: true });
  const targetPath = path.join(POSTS_DIR, finalFileName);

  if (fs.existsSync(targetPath)) {
    throw new Error(`이미 같은 이름의 파일이 존재합니다: ${finalFileName}`);
  }

  fs.writeFileSync(targetPath, markdownContent + "\n", "utf-8");
  console.log(`블로그 글 생성 완료: ${finalFileName}`);
}

main().catch((error) => {
  console.error("오류 발생 (기존 파일 유지):", error.message);
  process.exit(1);
});
