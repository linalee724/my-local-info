import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

// 블로그 글 파일들이 모여 있는 폴더 경로
const POSTS_DIR = path.join(process.cwd(), "src", "content", "posts");

// 블로그 글 메타데이터(frontmatter) 타입
export type PostMeta = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  category: string;
  tags: string[];
};

// 본문까지 포함된 블로그 글 타입
export type Post = PostMeta & {
  content: string;
};

// frontmatter의 date 값이 Date 객체로 읽힌 경우 YYYY-MM-DD 문자열로 변환
function normalizeDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string") {
    return value.trim();
  }
  return "";
}

// tags 값을 항상 문자열 배열로 정리
function normalizeTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((tag) => String(tag).trim()).filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }
  return [];
}

// 폴더에 있는 모든 .md 파일을 읽어 날짜 최신순으로 정렬해 반환
export function getAllPosts(): PostMeta[] {
  if (!fs.existsSync(POSTS_DIR)) {
    return [];
  }

  const fileNames = fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith(".md"));

  const posts = fileNames.map((fileName) => {
    const slug = fileName.replace(/\.md$/, "");
    const fullPath = path.join(POSTS_DIR, fileName);
    const fileContents = fs.readFileSync(fullPath, "utf-8");
    const { data } = matter(fileContents);

    return {
      slug,
      title: typeof data.title === "string" ? data.title : slug,
      date: normalizeDate(data.date),
      summary: typeof data.summary === "string" ? data.summary : "",
      category: typeof data.category === "string" ? data.category : "생활정보",
      tags: normalizeTags(data.tags),
    };
  });

  // 최신 날짜 글이 맨 위에 오도록 정렬
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

// slug(파일 이름)로 블로그 글 1개의 전체 내용(본문 포함) 읽기
export function getPostBySlug(slug: string): Post | undefined {
  if (!fs.existsSync(POSTS_DIR)) {
    return undefined;
  }

  const fullPath = path.join(POSTS_DIR, `${slug}.md`);
  if (!fs.existsSync(fullPath)) {
    return undefined;
  }

  const fileContents = fs.readFileSync(fullPath, "utf-8");
  const { data, content } = matter(fileContents);

  return {
    slug,
    title: typeof data.title === "string" ? data.title : slug,
    date: normalizeDate(data.date),
    summary: typeof data.summary === "string" ? data.summary : "",
    category: typeof data.category === "string" ? data.category : "생활정보",
    tags: normalizeTags(data.tags),
    content,
  };
}
