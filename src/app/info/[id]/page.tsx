import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  findLocalInfoById,
  formatKoreanDate,
  formatPeriod,
  loadLocalInfo,
} from "@/lib/local-info";

// 정적 내보내기(output: "export") 시 어떤 상세 페이지를 미리 만들지 목록으로 알려줌
export function generateStaticParams() {
  const data = loadLocalInfo();
  return data.items.map((item) => ({
    id: item.id,
  }));
}

// 목록에 없는 주소로 접속하면 404 안내 페이지를 보여줌
export const dynamicParams = false;

// 브라우저 탭 제목과 검색엔진용 설명을 항목에 맞게 자동으로 설정
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = findLocalInfoById(id);

  if (!item) {
    return {
      title: "정보를 찾을 수 없습니다 | 성남시 생활 정보",
    };
  }

  return {
    title: `${item.name} | 성남시 생활 정보`,
    description: item.summary,
  };
}

export default async function LocalInfoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = loadLocalInfo();
  const item = data.items.find((entry) => entry.id === id);

  if (!item) {
    notFound();
  }

  const isEvent = item.category === "행사";
  const isExternalLink = item.sourceUrl !== "#";

  // 상세 설명 전문이 있으면 사용하고, 없으면 요약 문장을 대신 표시
  const fullText = item.description ?? item.summary;
  const paragraphs = fullText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const badgeStyle = isEvent
    ? "bg-orange-100 text-orange-700 border-orange-200"
    : "bg-emerald-100 text-emerald-700 border-emerald-200";

  const primaryButtonStyle = isEvent
    ? "bg-orange-500 text-white hover:bg-orange-600"
    : "bg-emerald-600 text-white hover:bg-emerald-700";

  return (
    <div className="flex min-h-screen flex-col bg-[#fffaf5] text-[#3b2f2a]">
      {/* 상단 헤더 */}
      <header className="border-b border-amber-200/70 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white/90 px-4 py-2 text-sm font-semibold text-[#5a463c] shadow-xs transition-colors hover:bg-white hover:text-[#3b2f2a]"
          >
            ← 목록으로 돌아가기
          </Link>
          <nav aria-label="주요 메뉴" className="flex items-center gap-2">
            <Link
              href="/"
              className="text-sm font-bold text-orange-700 transition-opacity hover:opacity-80"
            >
              🏡 성남시 생활 정보
            </Link>
            <Link
              href="/blog/"
              className="rounded-full border border-amber-200 bg-white/85 px-3.5 py-1.5 text-sm font-semibold text-[#5a463c] transition-colors hover:bg-white"
            >
              블로그
            </Link>
          </nav>
        </div>
      </header>

      {/* 상세 정보 본문 */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <article className="rounded-2xl border border-amber-200/80 bg-white p-6 shadow-sm sm:p-10">
          {/* 카테고리 배지 */}
          <div>
            <span
              className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs font-semibold ${badgeStyle}`}
            >
              {isEvent ? "🎉 행사 · 축제" : "💛 지원금 · 혜택"}
            </span>
          </div>

          {/* 행사/혜택 이름 (크게) */}
          <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-[#3b2f2a] sm:text-4xl">
            {item.name}
          </h1>

          {/* 기간, 장소, 대상 요약 박스 */}
          <dl className="mt-6 space-y-3 rounded-2xl border border-amber-100 bg-[#fff8f0] p-5 text-sm sm:text-base">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-4">
              <dt className="w-16 shrink-0 font-bold text-[#8c6244]">기간</dt>
              <dd className="text-[#3b2f2a]">
                {formatPeriod(item.startDate, item.endDate)}
              </dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-amber-200/60 pt-3 sm:flex-row sm:items-start sm:gap-4">
              <dt className="w-16 shrink-0 font-bold text-[#8c6244]">장소</dt>
              <dd className="text-[#3b2f2a]">{item.location}</dd>
            </div>
            <div className="flex flex-col gap-1 border-t border-amber-200/60 pt-3 sm:flex-row sm:items-start sm:gap-4">
              <dt className="w-16 shrink-0 font-bold text-[#8c6244]">대상</dt>
              <dd className="text-[#3b2f2a]">{item.target}</dd>
            </div>
          </dl>

          {/* 상세 설명 전문 */}
          <section className="mt-8" aria-labelledby="detail-description">
            <h2
              id="detail-description"
              className="text-lg font-bold text-[#3b2f2a] sm:text-xl"
            >
              상세 설명
            </h2>
            <div className="mt-3 space-y-4 text-sm leading-7 text-[#59473f] sm:text-base sm:leading-8">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* 하단 버튼 영역: 원본 사이트 링크 + 목록으로 돌아가기 */}
          <div className="mt-10 flex flex-col gap-3 border-t border-amber-100 pt-6 sm:flex-row sm:items-center">
            <a
              href={item.sourceUrl}
              target={isExternalLink ? "_blank" : undefined}
              rel={isExternalLink ? "noopener noreferrer" : undefined}
              className={`inline-flex flex-1 items-center justify-center rounded-xl px-5 py-3.5 text-sm font-bold shadow-xs transition-colors sm:text-base ${primaryButtonStyle}`}
            >
              자세히 보기 →
            </a>
            <Link
              href="/"
              className="inline-flex flex-1 items-center justify-center rounded-xl border border-amber-200 bg-[#fff8f0] px-5 py-3.5 text-sm font-semibold text-[#5a463c] transition-colors hover:bg-amber-100/70 sm:flex-none sm:px-6 sm:text-base"
            >
              ← 목록으로 돌아가기
            </Link>
          </div>
        </article>
      </main>

      {/* 하단 푸터 */}
      <footer className="border-t border-amber-200/70 bg-[#fff3e6]">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-8 text-sm text-[#6b584f] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <p className="font-semibold text-[#4a3b34]">
              데이터 출처: {data.source}
            </p>
            {data.isSample && (
              <p className="text-xs text-[#8a7266]">
                현재 화면에는 테스트용 샘플 데이터가 표시되어 있습니다.
              </p>
            )}
          </div>

          <div className="text-xs text-[#7a665b] sm:text-right">
            <p>마지막 업데이트: {formatKoreanDate(data.updatedAt)}</p>
            <p className="mt-1">© 성남시 생활 정보</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
