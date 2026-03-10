import React, { useState } from "react";
import {
  Play,
  MessageCircle,
  Mail,
  Bookmark,
  Share2,
  Heart,
} from "lucide-react";

export default function ArticlesDetail() {
  const [showComments, setShowComments] = useState(false);

  return (
    <div className="bg-white text-zinc-900">
      {/* ===== HERO ===== */}
      <section className="relative h-[80vh] w-full bg-black">
        <img
          src="https://images.unsplash.com/photo-1631524095722-5fdb3f2c1c8c"
          className="absolute inset-0 h-full w-full object-cover"
          alt=""
        />
        <div className="absolute inset-0 bg-black/30" />

        <div className="relative z-10 flex h-full flex-col items-center justify-center text-center text-white">
          <h1 className="font-serif text-5xl md:text-6xl leading-tight mb-6">
            DNA break repair
          </h1>

          <div className="flex flex-col items-center">
            <div className="h-20 w-20 rounded-full border border-white flex items-center justify-center">
              <Play size={36} fill="white" />
            </div>
            <span className="mt-2 text-sm">4 minutes</span>
          </div>
        </div>
      </section>

      {/* ===== CONTENT + COMMENTS ===== */}
      <section className="mx-auto max-w-[1200px] px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-[180px_1fr_420px] gap-x-16">
          {/* ACTION BAR */}
          <aside className="text-sm text-zinc-600 space-y-4">
            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-2 hover:underline"
            >
              <MessageCircle size={16} /> 14 Comments
            </button>

            <button className="flex items-center gap-2 hover:underline">
              <Mail size={16} /> Email
            </button>

            <button className="flex items-center gap-2 hover:underline">
              <Bookmark size={16} /> Save
            </button>

            <button className="flex items-center gap-2 hover:underline">
              <Share2 size={16} /> Share
            </button>
          </aside>

          {/* ARTICLE */}
          <article className="max-w-[620px]">
            <h2 className="font-serif text-2xl leading-snug mb-4">
              Groundbreaking visuals capture how our bodies repair damaged DNA
            </h2>

            <p className="text-sm leading-relaxed text-zinc-700 mb-6">
              The biomedical animator Drew Berry is known for his dazzling
              visualisations of biological processes that unfold on microscopic
              scales. His imagery straddles the line between science and art.
            </p>

            <p className="text-sm leading-relaxed text-zinc-700 mb-6">
              This animation illustrates homologous recombination, in which
              specialised proteins repair damaged DNA using an intact copy as a
              template.
            </p>

            <p className="text-sm leading-relaxed text-zinc-700 mb-10">
              Through this glimpse into the worlds within us, Berry highlights
              the intricate biology that plays out unseen inside each of us.
            </p>

            <div className="text-xs text-zinc-500 space-y-1">
              <p>
                Video by the Walter and Eliza Hall Institute of Medical Research
              </p>
              <p>Animator: Drew Berry</p>
              <p>8 January 2026</p>
            </div>
          </article>

          {/* COMMENTS */}
          {showComments && (
            <aside className="border-l pl-10 space-y-8">
              <h3 className="font-serif text-xl">Comments</h3>

              {/* COMMENT ITEM */}
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <img
                    src="https://i.pravatar.cc/40"
                    className="w-8 h-8 rounded-full"
                    alt=""
                  />
                  <div>
                    <p className="text-sm font-medium">Gideon Koekoek</p>
                    <p className="text-xs text-zinc-500">
                      Author · 8 December 2025
                    </p>
                  </div>
                </div>

                <p className="text-sm text-zinc-700 leading-relaxed">
                  Thank you very much for your reply to my essay. I appreciate
                  your feedback. There is always a balance between narrative and
                  correctness.
                </p>

                <button className="mt-2 text-xs text-blue-600 hover:underline">
                  Read more
                </button>

                <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
                  <Heart size={14} /> 2
                </div>
              </div>

              {/* WRITE COMMENT */}
              <div className="pt-6 border-t">
                <textarea
                  placeholder="Write a comment…"
                  className="w-full border p-3 text-sm focus:outline-none"
                  rows={4}
                />
                <button className="mt-3 px-4 py-2 text-sm border hover:bg-black hover:text-white transition">
                  Post comment
                </button>
              </div>
            </aside>
          )}
        </div>
      </section>

      {/* ===== RELATED ===== */}
      <section className="mx-auto max-w-[1100px] px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
          {[
            {
              title:
                "Dive deep into an egg cell to see how ageing reboots when a new life begins",
              time: "2 minutes",
            },
            {
              title:
                "Forget space – the unknown worlds in pond scum are rich with life’s secrets",
              time: "3 minutes",
            },
            {
              title:
                "How our bodies can create billions of defences against disease with just 20,000 genes",
              time: "3 minutes",
            },
          ].map((item, i) => (
            <article key={i} className="group cursor-pointer">
              <div className="relative overflow-hidden">
                <img
                  src={`https://source.unsplash.com/random/600x400?biology,${i}`}
                  className="h-48 w-full object-cover group-hover:scale-105 transition-transform"
                  alt=""
                />
                <div className="absolute bottom-3 right-3 h-8 w-8 rounded-full border border-white text-white flex items-center justify-center">
                  <Play size={16} fill="white" />
                </div>
              </div>

              <h3 className="mt-4 font-serif text-lg leading-snug group-hover:underline">
                {item.title}
              </h3>

              <p className="mt-1 text-xs text-zinc-500">{item.time}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
