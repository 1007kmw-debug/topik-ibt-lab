import Link from "next/link";

export function BetaReviewBanner() {
  return (
    <Link
      href="/beta"
      className="group mt-3.5 block w-full rounded-2xl border border-[#D9A760]/65 bg-gradient-to-r from-[#FAF4E8] via-[#FCF9F2] to-[#FAF4E8] px-4 py-3 shadow-[0_8px_24px_-18px_rgba(20,20,19,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B48A45] hover:bg-[#FAF4E8] hover:shadow-[0_14px_30px_-18px_rgba(20,20,19,0.38)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B48A45] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:px-5"
    >
      <div className="flex flex-col items-center justify-center gap-2 text-center md:flex-row md:gap-3">
        <span className="inline-flex shrink-0 items-center rounded-full border border-[#D9A760]/40 bg-[#141413] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.1em] whitespace-nowrap text-[#E8C58E] uppercase">
          10 BETA SPOTS · FREE PASS
        </span>

        <p className="text-[13px] leading-[1.5] text-[#575550] sm:text-[13.5px]">
          <span>Try 1 free set &amp; leave an honest review</span>{" "}
          <span
            aria-hidden="true"
            className="inline-block font-semibold text-[#805C22] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
          >
            →
          </span>{" "}
          <span className="font-semibold text-[#141413] underline decoration-[#D9A760]/80 decoration-[1.5px] underline-offset-4 transition-colors group-hover:text-[#805C22] group-hover:decoration-[#B48A45]">
            Get the $39 full 2027 Pass free
          </span>
        </p>
      </div>
    </Link>
  );
}
