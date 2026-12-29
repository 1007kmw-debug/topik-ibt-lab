import Link from "next/link";
import { Fragment } from "react";

const FOOTER_LINKS = [
  { label: "About", href: "/legal#about" },
  { label: "Refund Policy", href: "/legal#refund" },
  { label: "Privacy", href: "/legal#privacy" },
  { label: "Contact", href: "/legal#contact" },
  { label: "Beta Program", href: "/beta" },
] as const;

interface SiteFooterProps {
  variant?: "default" | "practice";
}

export function SiteFooter({ variant = "default" }: SiteFooterProps) {
  if (variant === "practice") {
    return (
      <footer className="mt-auto border-t border-[#E4E2DC]/80 bg-[#F5F3EE]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-2 px-4 py-6 text-center sm:px-6">
          <p className="text-[12px] text-[#575550]">
            AI-estimated score for practice only. Not affiliated with NIIED.
          </p>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-[12px] text-[#575550]"
          >
            {FOOTER_LINKS.map((link, idx) => (
              <Fragment key={link.href}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#C8C5BC]">
                    ·
                  </span>
                )}
                <Link
                  href={link.href}
                  className="whitespace-nowrap transition-colors hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
                >
                  {link.label}
                </Link>
              </Fragment>
            ))}
          </nav>
        </div>
      </footer>
    );
  }

  return (
    <footer className="mt-auto border-t border-[#E4E2DC] bg-[#F5F3EE]">
      <div className="mx-auto max-w-[1160px] px-5 py-7 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="font-brand text-[16px] font-extrabold tracking-[-0.03em] text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
            >
              MARU.
            </Link>
            <span className="text-[12px] text-[#575550]">
              TOPIK Speaking &amp; IBT AI
            </span>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[12px] text-[#575550]"
          >
            {FOOTER_LINKS.map((link, idx) => (
              <Fragment key={link.href}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#C8C5BC]">
                    ·
                  </span>
                )}
                <Link
                  href={link.href}
                  className="whitespace-nowrap transition-colors hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141413]"
                >
                  {link.label}
                </Link>
              </Fragment>
            ))}
          </nav>
        </div>

        <p className="mt-4 border-t border-[#E4E2DC]/70 pt-3.5 text-[12px] text-[#575550]">
          Independent AI practice platform · Not affiliated with NIIED
        </p>
      </div>
    </footer>
  );
}
