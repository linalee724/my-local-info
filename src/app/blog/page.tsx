import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/posts";
import { formatKoreanDate } from "@/lib/local-info";

export const metadata: Metadata = {
  title: "블로그 | 성남시 생활 정보",
  description:
    "성남시 행사·축제, 지원금·혜택 소식을 쉽고 알차게 정리한 블로그 글 목록입니다.",
};

export default function BlogListPage() {
  const posts = getAllPosts();

  return (
    <div className="flex min-h-screen flex-col bg-[#fffaf5] text-[#3b2f2a]">
      {/* 상단 헤더 */}
      <header className="border-b border-amber-200/70 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-white/85 px-3.5 py-1 text-xs font-semibold text-orange-700 shadow-xs transition-colors hover:bg-white"
            >
              🏡 성남시 생활 정보
            </Link>
            <nav aria-label="주요 메뉴" className="flex items-center gap-2">
              <Link
                href="/"
                className="rounded-full border border-amber-200 bg-white/80 px-4 py-1.5 text-sm font-semibold text-[#5a463c] transition-colors hover:bg-white"
              >
                홈
              </Link>
              <Link
                href="/blog/"
                className="rounded-full bg-orange-500 px-4 py-1.5 text-sm font-semibold text-white shadow-xs"
              >
                블로그
              </Link>
            </nav>
          </div>

          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-[#3b2f2a] sm:text-4xl">
            ✍️ 우리 동네 블로그
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6b584f] sm:text-base">
            알아두면 도움 되는 성남시 행사 후기와 지원금 정리 글을 모아 보여드려요.
          </p>
        </div>
      </header>

      {/* 블로그 글 목록 */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-amber-200/80 bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-bold text-[#3b2f2a]">
              아직 작성된 블로그 글이 없습니다.
            </p>
            <p className="mt-2 text-sm text-[#7a665b]">
              곧 유용한 우리 동네 생활 정보 글이 이곳에 올라올 예정이에요.
            </p>
            <div className="mt-6">
              <Link
                href="/"
                className="inline-flex items-center rounded-full bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
              >
                ← 메인 페이지로 돌아가기
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}/`}
                className="group flex h-full flex-col justify-between rounded-2xl border border-amber-200/80 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full border border-orange-200 bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                      {post.category}
                    </span>
                    {post.date && (
                      <time
                        dateTime={post.date}
                        className="text-xs text-[#8a7266]"
                      >
                        {formatKoreanDate(post.date)}
                      </time>
                    )}
                  </div>

                  <h2 className="mt-3 text-lg font-bold leading-snug text-[#3b2f2a] sm:text-xl">
                    {post.title}
                  </h2>

                  {post.summary && (
                    <p className="mt-2.5 text-sm leading-relaxed text-[#6b584f]">
                      {post.summary}
                    </p>
                  )}
                </div>

                <div className="mt-5">
                  {post.tags.length > 0 && (
                    <div className="mb-4 flex flex-wrap gap-1.5">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[#fff8f0] px-2.5 py-0.5 text-xs font-medium text-[#8c6244]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <span className="inline-flex w-full items-center justify-center rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-700 transition-colors group-hover:bg-orange-100">
                    글 읽어보기 →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      {/* 하단 푸터 */}
      <footer className="border-t border-amber-200/70 bg-[#fff3e6]">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-8 text-sm text-[#6b584f] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="font-semibold text-[#4a3b34]">성남시 생활 정보 블로그</p>
          <p className="text-xs text-[#7a665b]">© 성남시 생활 정보</p>
        </div>
      </footer>
    </div>
  );
}
