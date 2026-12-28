import Link from "next/link";
import {
  formatKoreanDate,
  formatPeriod,
  loadLocalInfo,
  type LocalInfoItem,
} from "@/lib/local-info";

// 행사/혜택 카드 1장을 그리는 부품(컴포넌트)
function InfoCard({ item }: { item: LocalInfoItem }) {
  const isEvent = item.category === "행사";

  // 카테고리에 따라 따뜻하고 구분하기 쉬운 색상 적용
  const badgeStyle = isEvent
    ? "bg-orange-100 text-orange-700 border-orange-200"
    : "bg-emerald-100 text-emerald-700 border-emerald-200";

  const buttonStyle = isEvent
    ? "bg-orange-50 text-orange-700 group-hover:bg-orange-100 border-orange-200"
    : "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100 border-emerald-200";

  const periodLabel = isEvent ? "일정" : "기간";

  return (
    <Link
      href={`/info/${item.id}/`}
      className="group flex h-full flex-col justify-between rounded-2xl border border-amber-200/80 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md sm:p-6"
    >
      <div>
        {/* 상단 카테고리 배지 */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${badgeStyle}`}
          >
            {isEvent ? "🎉 행사 · 축제" : "💛 지원금 · 혜택"}
          </span>
        </div>

        {/* 제목과 요약 설명 */}
        <h3 className="text-lg font-bold leading-snug text-[#3b2f2a] sm:text-xl">
          {item.name}
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[#6b584f]">
          {item.summary}
        </p>

        {/* 기간 / 장소 / 대상 정보 목록 */}
        <dl className="mt-5 space-y-2 rounded-xl bg-[#fff8f0] p-3.5 text-sm">
          <div className="flex items-start gap-2">
            <dt className="w-12 shrink-0 font-semibold text-[#8c6244]">
              {periodLabel}
            </dt>
            <dd className="text-[#4a3b34]">
              {formatPeriod(item.startDate, item.endDate)}
            </dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="w-12 shrink-0 font-semibold text-[#8c6244]">장소</dt>
            <dd className="text-[#4a3b34]">{item.location}</dd>
          </div>
          <div className="flex items-start gap-2">
            <dt className="w-12 shrink-0 font-semibold text-[#8c6244]">대상</dt>
            <dd className="text-[#4a3b34]">{item.target}</dd>
          </div>
        </dl>
      </div>

      {/* 하단 상세 페이지 이동 안내 버튼 */}
      <div className="mt-5">
        <span
          className={`inline-flex w-full items-center justify-center rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${buttonStyle}`}
        >
          상세 정보 보기 →
        </span>
      </div>
    </Link>
  );
}

export default function Home() {
  const data = loadLocalInfo();

  // 카테고리별로 목록 나누기
  const events = data.items.filter((item) => item.category === "행사");
  const benefits = data.items.filter((item) => item.category === "혜택");

  return (
    <div className="flex min-h-screen flex-col bg-[#fffaf5] text-[#3b2f2a]">
      {/* 1. 상단 헤더 */}
      <header className="border-b border-amber-200/70 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-white/80 px-3.5 py-1 text-xs font-semibold text-orange-700 shadow-xs">
              🏡 우리 동네 생활 정보
            </p>
            <nav aria-label="주요 메뉴" className="flex items-center gap-2">
              <Link
                href="/"
                className="rounded-full bg-orange-500 px-4 py-1.5 text-sm font-semibold text-white shadow-xs"
              >
                홈
              </Link>
              <Link
                href="/blog/"
                className="rounded-full border border-amber-200 bg-white/85 px-4 py-1.5 text-sm font-semibold text-[#5a463c] transition-colors hover:bg-white"
              >
                블로그
              </Link>
            </nav>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#3b2f2a] sm:text-4xl">
            성남시 생활 정보
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6b584f] sm:text-base">
            이번 달 놓치기 아까운 동네 행사·축제와 받을 수 있는 지원금·혜택을
            따뜻하고 알기 쉽게 모아 보여드려요.
          </p>

          {/* 섹션 바로가기 버튼 */}
          <nav
            aria-label="페이지 바로가기"
            className="mt-6 flex flex-wrap gap-2.5"
          >
            <a
              href="#events"
              className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600"
            >
              이번 달 행사/축제
              <span className="rounded-full bg-white/25 px-2 py-0.5 text-xs">
                {events.length}
              </span>
            </a>
            <a
              href="#benefits"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow-xs transition-colors hover:bg-emerald-50"
            >
              지원금/혜택 정보
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs">
                {benefits.length}
              </span>
            </a>
          </nav>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-14 px-4 py-10 sm:px-6 sm:py-14">
        {/* 2. 이번 달 행사/축제 카드 목록 */}
        <section id="events" aria-labelledby="events-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="events-heading"
                className="text-xl font-bold text-[#3b2f2a] sm:text-2xl"
              >
                🎉 이번 달 행사/축제
              </h2>
              <p className="mt-1 text-sm text-[#7a665b]">
                카드를 누르면 자세한 일정과 안내 내용을 볼 수 있어요.
              </p>
            </div>
            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
              총 {events.length}건
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((item) => (
              <InfoCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        {/* 3. 지원금/혜택 정보 카드 목록 */}
        <section id="benefits" aria-labelledby="benefits-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="benefits-heading"
                className="text-xl font-bold text-[#3b2f2a] sm:text-2xl"
              >
                💛 지원금/혜택 정보
              </h2>
              <p className="mt-1 text-sm text-[#7a665b]">
                해당된다면 꼭 챙겨 받아야 할 성남시·경기도 지원 정보예요.
              </p>
            </div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              총 {benefits.length}건
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {benefits.map((item) => (
              <InfoCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      </main>

      {/* 4. 하단 푸터 */}
      <footer className="border-t border-amber-200/70 bg-[#fff3e6]">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-8 text-sm text-[#6b584f] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <p className="font-semibold text-[#4a3b34]">
              데이터 출처: {data.source}
            </p>
            {data.isSample && (
              <p className="text-xs text-[#8a7266]">
                현재 화면에는 테스트용 샘플 데이터가 표시되어 있으며, 추후 실제
                API 데이터로 자동 교체될 예정입니다.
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
