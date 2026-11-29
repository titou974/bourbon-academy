import Image from "next/image";
import Link from "next/link";
import { COPY } from "@/constants/fr_strings";
import { IMAGES } from "@/constants/images";

export function BlogHeader() {
  return (
    <header className="flex flex-col items-center px-6 pt-5">
      <nav className="w-full max-w-5xl border border-border rounded-[var(--radius-pill)] h-[51px] md:h-[71px] px-8 flex items-center justify-between backdrop-blur-sm">
        <Link href="/" className="flex items-center">
          <Image
            src={IMAGES.logo.src}
            alt={IMAGES.logo.alt}
            width={IMAGES.logo.width}
            height={IMAGES.logo.height}
          />
        </Link>
        <ul className="flex gap-4 md:gap-8">
          <li>
            <Link
              href="/blog"
              className="text-text-primary text-sm tracking-[-0.64px] hover:opacity-60 transition-opacity"
            >
              Blog
            </Link>
          </li>
          <li className="hidden md:block">
            <Link
              href="/etudes-dentaires-en-espagne"
              className="text-text-primary text-sm tracking-[-0.64px] hover:opacity-60 transition-opacity"
            >
              Études dentaires en Espagne
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}

export function BlogFooter() {
  return (
    <footer className="bg-black mt-6 px-6 py-10">
      <div className="max-w-5xl mx-auto flex flex-col items-center gap-4">
        <nav aria-label="Pages du site">
          <ul className="list-none m-0 p-0 flex flex-wrap justify-center gap-x-8 gap-y-2">
            <li>
              <Link
                href="/"
                className="text-white/60 hover:text-white transition-colors"
              >
                Accueil
              </Link>
            </li>
            <li>
              <Link
                href="/blog"
                className="text-white/60 hover:text-white transition-colors"
              >
                Blog
              </Link>
            </li>
            <li>
              <Link
                href="/etudes-dentaires-en-espagne"
                className="text-white/60 hover:text-white transition-colors"
              >
                Études dentaires en Espagne
              </Link>
            </li>
          </ul>
        </nav>
        <p className="text-white/30 text-[11px]">
          {COPY.footer.copyright(new Date().getFullYear())}
        </p>
      </div>
    </footer>
  );
}
