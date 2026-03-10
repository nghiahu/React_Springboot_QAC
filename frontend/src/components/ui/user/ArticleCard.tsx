export default function ArticleCard({ article, size = "normal" }) {
  const isLarge = size === "large";

  return (
    <article className="group cursor-pointer">
      <div className="overflow-hidden rounded-sm">
        <img
          src={article.image}
          alt={article.title}
          className={`w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
            isLarge ? "h-[360px]" : "h-56"
          }`}
        />
      </div>

      <div className="mt-4">
        <span className="text-xs uppercase tracking-wide text-zinc-500">
          {article.category}
        </span>

        <h2
          className={`mt-1 font-serif leading-snug group-hover:underline ${
            isLarge ? "text-2xl font-semibold" : "text-lg"
          }`}
        >
          {article.title}
        </h2>

        {article.excerpt && (
          <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
            {article.excerpt}
          </p>
        )}
      </div>
    </article>
  );
}
