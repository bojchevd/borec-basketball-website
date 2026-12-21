import { defineField, defineType } from "sanity";

// Written by /api/preorder. Document IDs start with "preorder." so they are
// private (only readable with a token), even though the dataset is public.
export const preorder = defineType({
  name: "preorder",
  title: "Преднарачка",
  type: "document",
  fields: [
    defineField({ name: "productId", title: "Производ", type: "string" }),
    defineField({ name: "name", title: "Име", type: "string" }),
    defineField({ name: "email", title: "Е-маил", type: "string" }),
    defineField({ name: "phone", title: "Телефон", type: "string" }),
    defineField({ name: "size", title: "Големина", type: "string" }),
    defineField({ name: "price", title: "Цена (ден.)", type: "number" }),
    defineField({ name: "ref", title: "Извор", type: "string" }),
    defineField({ name: "createdAt", title: "Време", type: "datetime" }),
  ],
  preview: {
    select: { title: "name", subtitle: "size", productId: "productId" },
    prepare: ({ title, subtitle, productId }) => ({
      title,
      subtitle: `${productId} · ${subtitle}`,
    }),
  },
});
