import Image from "next/image";

export function BackgroundBranding() {
  return (
    <section
      aria-label="Freaky Apple information"
      className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center px-6 pb-20"
    >
      <div className="flex max-w-full flex-col items-center gap-4 text-center text-muted-foreground">
        <h1 className="font-display -space-y-3 text-balance text-center text-8xl font-normal leading-none tracking-tighter opacity-20 sm:text-9xl">
          <span className="block">The</span>
          <span className="block">Original</span>
          <span className="block">Freaky Apple</span>
        </h1>

        <Image
          alt=""
          aria-hidden="true"
          className="size-14 object-contain grayscale mix-blend-multiply opacity-20 sm:size-20 lg:size-24"
          draggable="false"
          height={96}
          src="/codex.webp"
          unoptimized
          width={96}
        />

        <span className="text-xs opacity-40">a Codex Pet</span>

        <div className="flex items-center justify-center gap-1">
          <a
            aria-label="Freaky Apple on GitHub"
            className="group pointer-events-auto rounded-full p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            href="https://github.com/peacenode/freaky-apple"
            rel="noopener noreferrer"
            target="_blank"
          >
            <Image
              alt=""
              aria-hidden="true"
              className="size-3.5 object-contain opacity-20 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
              height={14}
              src="/github-mark.svg"
              unoptimized
              width={14}
            />
          </a>
          <a
            aria-label="Peace Node on X"
            className="group pointer-events-auto rounded-sm bg-white p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            href="https://x.com/peace_node"
            rel="noopener noreferrer"
            target="_blank"
          >
            <Image
              alt=""
              aria-hidden="true"
              className="size-3.5 object-contain opacity-20 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
              height={14}
              src="/x-logo.svg"
              unoptimized
              width={14}
            />
          </a>
        </div>
      </div>
    </section>
  );
}
