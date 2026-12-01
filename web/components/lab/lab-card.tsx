import Link from "next/link"
import type {DemoInfo} from "@/components/demoscene/catalog"

/** One direction: its film loops muted; the live piece is one click away. */
export function LabCard({demo, isHero}: {demo: DemoInfo; isHero: boolean}) {
  return (
    <article id={demo.slug} className="flex scroll-mt-24 flex-col">
      <Link href={`/lab/${demo.slug}`} data-tip={`How it is made: ${demo.stack}\nClick: open it live, full screen`} className="lift group relative block overflow-hidden rounded-xl border border-border bg-black">
        <video
          className="aspect-video w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          src={`/lab/films/${demo.slug}.mp4`}
          poster={`/demoscene/${demo.slug}.jpg`}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
        {isHero && (
          <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
            On the home page now
          </span>
        )}
      </Link>
      <h2 className="mt-5 text-2xl font-semibold tracking-tight text-foreground">{demo.title}</h2>
      <p className="mt-2 leading-relaxed text-muted-foreground">{demo.line}</p>
      <p className="mt-2 text-sm text-foreground/55">
        Learned from{" "}
        <a href={demo.reference.url} target="_blank" rel="noopener noreferrer" data-tip={`The original: ${demo.reference.url.replace(/^https?:\/\//, "")}`} className="text-primary hover:underline">
          {demo.reference.name}
        </a>{" "}
        · {demo.reference.win}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href={`/lab/${demo.slug}`}
          data-tip={`Full screen, live in your browser. ${demo.hint}`}
          className="inline-flex h-11 items-center justify-center rounded-lg bg-primary/15 px-5 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          Open it live
        </Link>
        <a
          href={`/?demo=${demo.slug}`}
          data-tip={`The home page with ${demo.title} behind the text`}
          className="inline-flex h-11 items-center justify-center rounded-lg border border-foreground/25 px-5 text-sm font-medium text-foreground transition-colors hover:border-foreground/50"
        >
          See it on the home page
        </a>
      </div>
    </article>
  )
}
