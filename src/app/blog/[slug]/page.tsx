import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getAllPosts, getPostBySlug } from "@/lib/posts";
import { formatKoreanDate } from "@/lib/local-info";

// 정적 내보내기(output: "export") 시 미리 생성할 블로그 글 목록
export function generateStaticParams() {
  const posts = getAllPosts();
  if (posts.length === 0) {
    // output: "export"는 최소 1개의 경로가 필요하므로 글이 아직 없을 때만 임시 경로를 사용
    return [{ slug: "_empty" }];
  }
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return {
      title: "글을 찾을 수 없습니다 | 성남시 생활 정보",
    };
  }

  return {
    title: `${post.title} | 성남시 생활 정보 블로그`,
    description: post.summary,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    if (slug === "_empty") {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#fffaf5] px-4 text-center text-[#3b2f2a]">
          <div className="max-w-md rounded-2xl border border-amber-200/80 bg-white p-8 shadow-sm">
            <p className="text-lg font-bold">아직 작성된 블로그 글이 없습니다.</p>
            <p className="mt-2 text-sm text-[#7a665b]">
              곧 새로운 우리 동네 생활 정보 글이 올라올 예정이에요.
            </p>
            <Link
              href="/blog/"
              className="mt-6 inline-flex items-center rounded-full bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
            >
              ← 블로그 목록으로
            </Link>
          </div>
        </div>
      );
    }
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#fffaf5] text-[#3b2f2a]">
      {/* 상단 헤더 */}
      <header className="border-b border-amber-200/70 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <Link
            href="/blog/"
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white/90 px-4 py-2 text-sm font-semibold text-[#5a463c] shadow-xs transition-colors hover:bg-white hover:text-[#3b2f2a]"
          >
            ← 블로그 목록으로
          </Link>
          <nav aria-label="주요 메뉴" className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-full border border-amber-200 bg-white/80 px-3.5 py-1.5 text-sm font-semibold text-[#5a463c] transition-colors hover:bg-white"
            >
              홈
            </Link>
            <Link
              href="/blog/"
              className="rounded-full bg-orange-500 px-3.5 py-1.5 text-sm font-semibold text-white shadow-xs"
            >
              블로그
            </Link>
          </nav>
        </div>
      </header>

      {/* 블로그 글 본문 */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <article className="rounded-2xl border border-amber-200/80 bg-white p-6 shadow-sm sm:p-10">
          {/* 카테고리 및 날짜 */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-full border border-orange-200 bg-orange-100 px-3.5 py-1 text-xs font-semibold text-orange-700">
              {post.category}
            </span>
            {post.date && (
              <time
                dateTime={post.date}
                className="text-sm font-medium text-[#8a7266]"
              >
                {formatKoreanDate(post.date)}
              </time>
            )}
          </div>

          {/* 제목 */}
          <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-[#3b2f2a] sm:text-4xl">
            {post.title}
          </h1>

          {/* 요약 */}
          {post.summary && (
            <p className="mt-4 rounded-xl border border-amber-100 bg-[#fff8f0] p-4 text-sm leading-relaxed text-[#6b584f] sm:text-base">
              {post.summary}
            </p>
          )}

          {/* 마크다운 본문 렌더링 */}
          <div className="prose prose-amber mt-8 max-w-none prose-headings:text-[#3b2f2a] prose-p:leading-relaxed prose-p:text-[#4a3b34] prose-a:text-orange-600 prose-strong:text-[#3b2f2a] prose-li:text-[#4a3b34]">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {post.content}
            </ReactMarkdown>
          </div>

          {/* 태그 */}
          {post.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2 border-t border-amber-100 pt-6">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-amber-200/80 bg-[#fff8f0] px-3 py-1 text-xs font-semibold text-[#8c6244]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* 하단 버튼 */}
          <div className="mt-8 flex flex-col gap-3 border-t border-amber-100 pt-6 sm:flex-row">
            <Link
              href="/blog/"
              className="inline-flex flex-1 items-center justify-center rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-orange-600"
            >
              ← 블로그 목록으로
            </Link>
            <Link
              href="/"
              className="inline-flex flex-1 items-center justify-center rounded-xl border border-amber-200 bg-[#fff8f0] px-5 py-3 text-sm font-semibold text-[#5a463c] transition-colors hover:bg-amber-100/70"
            >
              홈으로 가기
            </Link>
          </div>
        </article>
      </main>

      {/* 하단 푸터 */}
      <footer className="border-t border-amber-200/70 bg-[#fff3e6]">
        <div className="mx-auto flex max-w-3xl flex-col gap-2 px-4 py-8 text-sm text-[#6b584f] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="font-semibold text-[#4a3b34]">성남시 생활 정보 블로그</p>
          <p className="text-xs text-[#7a665b]">© 성남시 생활 정보</p>
        </div>
      </footer>
    </div>
  );
}
