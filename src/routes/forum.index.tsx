import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import {
  CommunityHero,
  CommunityShell,
  ErrorPanel,
  LoadingPanel,
} from "@/features/community/CommunityShell";
import { pageHead } from "@/lib/seo";
import { getForumCategories, getLatestTopics } from "@/features/forum/api";
import { forumKeys, TopicComposer, TopicList } from "@/features/forum/components";

export const Route = createFileRoute("/forum/")({
  head: () =>
    pageHead({
      title: "Форум — NCEA",
      description: "Обсуждения Minecraft-разработки, дизайна и проектов сообщества NCEA.",
      path: "/forum",
    }),
  component: ForumPage,
});

function ForumPage() {
  const categories = useQuery({ queryKey: forumKeys.categories, queryFn: getForumCategories });
  const topics = useQuery({ queryKey: forumKeys.topics(), queryFn: () => getLatestTopics() });
  return (
    <CommunityShell>
      <section className="community-section">
        <CommunityHero
          title="Форум NCEA"
          description="Обсуждайте разработку, показывайте проекты и находите команду. Читать можно без аккаунта."
        />
        {categories.isLoading ? (
          <LoadingPanel />
        ) : categories.error ? (
          <ErrorPanel message={categories.error.message} />
        ) : (
          <>
            <div className="category-grid">
              {categories.data?.map((category) => (
                <Link
                  key={category.id}
                  to="/forum/category/$slug"
                  params={{ slug: category.slug }}
                  className="category-card"
                >
                  <span>
                    <h2>{category.name}</h2>
                    <p>{category.description}</p>
                  </span>
                  <ChevronRight aria-hidden="true" />
                </Link>
              ))}
            </div>
            <TopicComposer categories={categories.data ?? []} />
          </>
        )}
        <h2 className="community-subtitle">Последние темы</h2>
        {topics.isLoading ? (
          <LoadingPanel />
        ) : topics.error ? (
          <ErrorPanel message={topics.error.message} />
        ) : (
          <TopicList topics={topics.data ?? []} />
        )}
      </section>
    </CommunityShell>
  );
}
