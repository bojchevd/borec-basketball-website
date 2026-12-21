import { defineArrayMember, defineField, defineType } from "sanity";

// Written by /api/order from the fan shop form. Document IDs start with
// "order." so they are private (only readable with a token).
export const order = defineType({
  name: "order",
  title: "Нарачка (шоп)",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Име", type: "string" }),
    defineField({ name: "email", title: "Е-маил", type: "string" }),
    defineField({ name: "phone", title: "Телефон", type: "string" }),
    defineField({
      name: "items",
      title: "Производи",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "orderItem",
          fields: [
            defineField({ name: "productId", title: "ID", type: "string" }),
            defineField({ name: "name", title: "Производ", type: "string" }),
            defineField({ name: "size", title: "Големина", type: "string" }),
            defineField({ name: "qty", title: "Количина", type: "number" }),
            defineField({ name: "unitPrice", title: "Цена (ден.)", type: "number" }),
          ],
          preview: {
            select: { name: "name", size: "size", qty: "qty" },
            prepare: ({ name, size, qty }) => ({
              title: `${qty}× ${name}${size ? ` (${size})` : ""}`,
            }),
          },
        }),
      ],
    }),
    defineField({ name: "total", title: "Вкупно (ден.)", type: "number" }),
    defineField({ name: "hasPriceOnRequest", title: "Има производ со цена по договор", type: "boolean" }),
    defineField({ name: "note", title: "Белешка", type: "text" }),
    defineField({
      name: "status",
      title: "Статус",
      type: "string",
      options: { list: ["Нова", "Потврдена", "Подигната", "Откажана"] },
      initialValue: "Нова",
    }),
    defineField({ name: "createdAt", title: "Време", type: "datetime" }),
  ],
  orderings: [
    { title: "Најнови", name: "newest", by: [{ field: "createdAt", direction: "desc" }] },
  ],
  preview: {
    select: { title: "name", total: "total", status: "status" },
    prepare: ({ title, total, status }) => ({
      title,
      subtitle: `${status ?? "Нова"} · ${total ?? 0} ден.`,
    }),
  },
});
