import { getTranslations } from "next-intl/server";
import { pageRequireRole } from "@/lib/auth/guards";
import {
  getCategoriesForAdmin,
  getTagsForAdmin,
} from "@/features/admin/queries";
import { CategoryEditRow } from "@/features/admin/components/category-edit-row";
import { TagEditRow } from "@/features/admin/components/tag-edit-row";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/empty-state";
import { SearchX } from "lucide-react";

export default async function AdminTaxonomyPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  await pageRequireRole("ADMIN");
  const { tag: tagQ } = await searchParams;
  const [categories, tags, t, tAdmin] = await Promise.all([
    getCategoriesForAdmin(),
    getTagsForAdmin(tagQ),
    getTranslations("admin.taxonomy"),
    getTranslations("admin"),
  ]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-10">
      <section>
        <h2 className="mb-3 text-sm text-muted-foreground">{t("categories")}</h2>
        <div className="divide-y divide-border/60">
          {categories.map((c) => (
            <CategoryEditRow
              key={c.id}
              id={c.id}
              slug={c.slug}
              initialName={c.name}
              initialSort={c.sort}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm text-muted-foreground">{t("tags")}</h2>
        <form action="/admin/taxonomy" className="mb-4">
          <Input
            name="tag"
            defaultValue={tagQ ?? ""}
            placeholder={t("searchTags")}
            className="max-w-xs"
          />
        </form>
        {tags.length === 0 ? (
          <EmptyState icon={SearchX} title={tAdmin("emptyResults")} fill={false} />
        ) : (
          <div className="divide-y divide-border/60">
            {tags.map((tag) => (
              <TagEditRow
                key={tag.id}
                id={tag.id}
                slug={tag.slug}
                initialName={tag.name}
                projectCount={tag._count.projects}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
