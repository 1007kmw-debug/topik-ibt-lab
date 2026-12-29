import Link from "next/link";

export function BetaReviewBanner() {
  return (
    <div className="pt-2 pb-4 text-center">
      <Link
        href="/beta"
        className="group inline-flex max-w-full flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 rounded-2xl border border-[#D9A760]/40 bg-[#FAF4E8]/80 px-4 py-2 text-[12.5px] leading-[1.45] text-[#575550] transition-colors hover:border-[#B48A45] hover:bg-[#FAF4E8] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B48A45] sm:rounded-full sm:text-[13px]"
      >
        <span>Want the full 2027 Pass for free?</span>
        <span className="inline-flex items-center gap-1 font-semibold text-[#805C22]">
          <span>Leave an honest beta review (10 spots)</span>
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
          >
            →
          </span>
        </span>
      </Link>
    </div>
  );
}
