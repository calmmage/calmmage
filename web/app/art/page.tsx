"use client"

import {useState} from "react"
import {Navigation} from "@/components/navigation"
import {SiteFooter} from "@/components/site-footer"

const particleSimulations = [
  {title: "Interactive Particle Field", src: "/particles/index.html"},
  {title: "Heart", src: "/showcase/demo6-heart/index.html"},
  {title: "Square", src: "/showcase/demo5-square/index.html"},
  {title: "Fast Circle", src: "/showcase/demo1-fast-circle/index.html"},
  {title: "Slow Circle", src: "/showcase/demo2-slow-circle/index.html"},
  {title: "Lemniscate", src: "/showcase/demo3-lemniscate/index.html"},
  {title: "Tube", src: "/showcase/demo4-tube/index.html"},
]

export default function ArtPage() {
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null)

  return (
    <main className="min-h-screen bg-background">
      <Navigation/>
      <div className="flex flex-col gap-6 px-6 pb-24 pt-24 md:flex-row md:pt-28">
        {/* Sidebar */}
        <aside className="order-last w-full flex-shrink-0 md:order-first md:w-64">
          <div className="sticky top-24 space-y-2">
            <a href="/showcase/cloth/index.html" data-tip="A cloth simulated live, full screen: drag the fabric, or cut a seam" className="block rounded-lg border border-border/60 bg-card/40 px-4 py-3 font-semibold text-foreground transition hover:border-primary/60 hover:bg-card/70">
              The mantle ↗
            </a>
            <button
              onClick={() => setSelectedDemo(null)}
              data-tip={`All ${particleSimulations.length} side by side`}
              className="w-full rounded-lg border border-border/60 bg-card/40 px-4 py-3 text-left font-semibold text-foreground transition hover:border-primary/60 hover:bg-card/70"
            >
              Particle Simulations
            </button>
            <div className="space-y-1 pl-4">
              {particleSimulations.map((demo) => (
                <button
                  key={demo.title}
                  onClick={() => setSelectedDemo(demo.title)}
                  data-tip={`${demo.title}, large`}
                  className={`w-full rounded-md px-3 py-2 text-left text-sm transition ${
                    selectedDemo === demo.title
                      ? "bg-primary/20 text-primary font-medium"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {demo.title}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          <header className="mb-8 text-center">
            {/* tooltips-hover: the line under the title → its tooltip */}
            <h1 className="mx-auto w-max text-4xl font-bold text-foreground md:text-5xl" data-tip="Interactive motion experiments. Click any simulation to explore">
              Art
            </h1>
            {/* phones: the list sits below the demos, so the one piece only it links to is here too */}
            <a href="/showcase/cloth/index.html" data-tip="A cloth simulated live, full screen: drag the fabric, or cut a seam" className="mt-4 inline-flex h-11 items-center rounded-lg border border-border/60 bg-card/40 px-4 font-semibold text-foreground hover:border-primary/60 md:hidden">
              The mantle ↗
            </a>
          </header>

          {selectedDemo === null ? (
            // Grid view - all demos
            <div className="grid gap-6 md:grid-cols-2">
              {particleSimulations.map((demo) => (
                <div
                  key={demo.title}
                  className="lift rounded-lg border border-border/60 bg-card/40 p-4 backdrop-blur hover:bg-card/70"
                >
                  <button
                    onClick={() => setSelectedDemo(demo.title)}
                    data-tip="Open it large"
                    className="mb-3 text-lg font-semibold text-foreground hover:text-primary transition-colors"
                  >
                    {demo.title}
                  </button>
                  <div className="overflow-hidden rounded-md border border-border/60 bg-background/60 aspect-square">
                    <iframe
                      title={demo.title}
                      src={demo.src}
                      loading="lazy"
                      scrolling="no"
                      className="h-full w-full border-0"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // Single demo view
            <div className="rounded-lg border border-border/60 bg-card/40 p-6 backdrop-blur">
              <h2 className="mb-6 text-2xl font-semibold text-foreground">{selectedDemo}</h2>
              <div className="overflow-hidden rounded-md border border-border/60 bg-background/60">
                <iframe
                  title={selectedDemo}
                  src={particleSimulations.find((d) => d.title === selectedDemo)?.src}
                  loading="lazy"
                  scrolling="no"
                  className="h-[600px] w-full border-0 md:h-[700px]"
                />
              </div>
            </div>
          )}
        </div>
      </div>
      <SiteFooter />
    </main>
  )
}
