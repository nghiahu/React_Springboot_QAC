import Header from "@/components/ui/user/Header";
import ArticleCard from "@/components/ui/user/ArticleCard";
import Sidebar from "@/components/ui/user/Sidebar";
import Footer from "@/components/ui/user/Footer";

const featured = {
  title: "Red tape on a blue planet",
  category: "Essay",
  image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
  excerpt:
    "Bureaucracy is often framed as a human problem, but its roots lie much deeper in how we organise the world.",
};

const articles = [
  {
    title: "Philosophy of religion — undefinable yet indispensable",
    category: "Essay",
    image: "https://images.unsplash.com/photo-1529070538774-1843cb3265df",
  },
  {
    title: "The psychology of moral injury",
    category: "Psychology",
    image: "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d",
  },
  {
    title: "Can history ever be objective?",
    category: "History",
    image: "https://images.unsplash.com/photo-1519681393784-d120267933ba",
  },
];

const popular = [
  "Illness and disease — The spiral of suffering",
  "The ancient world — The erotic poems of Bilitis",
  "Human rights and justice — Why is this Kenyan artefact…",
  "Psychology — The limits of empathy",
];

export default function Home() {
  return (
    <>
      <Header />

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* GRID CHÍNH */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10">
          {/* CỘT TRÁI (FEATURED + LIST) */}
          <section className="lg:col-span-8">
            {/* FEATURED */}
            <ArticleCard article={featured} size="large" />

            {/* LIST BÀI */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
              {articles.map((a, i) => (
                <ArticleCard key={i} article={a} />
              ))}
            </div>
          </section>

          {/* SIDEBAR */}
          <section className="lg:col-span-4 mt-16 lg:mt-0">
            <Sidebar popular={popular} />
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
