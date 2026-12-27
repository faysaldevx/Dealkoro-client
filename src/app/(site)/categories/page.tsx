import type { Metadata } from "next";
import { Shapes } from "lucide-react";
import { CategoryTile } from "@/components/site/category-tile";
import { PageHeader } from "@/components/site/section";
import { EmptyState } from "@/components/ui/feedback";
import { tryGet } from "@/lib/server-api";
import type { Category } from "@/lib/types";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const result = await tryGet<Category[]>("/categories");
  return (
    <>
      <PageHeader title="Categories" text="Pick a category to see what is for sale right now." />
      <div className="container-page pt-10">
        {result?.data.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {result.data.map((category) => (
              <div key={category._id}>
                <CategoryTile category={category} />
                <p className="mt-2 text-muted">{category.description}</p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={Shapes} title={result ? "No categories yet" : "Categories could not be loaded"}>
            {result ? "Categories appear here once an admin adds them." : "Please refresh the page in a moment."}
          </EmptyState>
        )}
      </div>
    </>
  );
}
