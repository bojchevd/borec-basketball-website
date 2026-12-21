import { createClient } from "next-sanity";
import { PREORDER } from "@/data/preorder";

export const writeClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: "2024-01-01",
  useCdn: false,
  token: process.env.SANITY_API_WRITE_TOKEN,
});

export async function getPreorderCount(): Promise<number> {
  return writeClient.fetch<number>(
    `count(*[_type == "preorder" && productId == $productId])`,
    { productId: PREORDER.productId },
    { cache: "no-store" },
  );
}

export async function getSpotsLeft(): Promise<number> {
  const count = await getPreorderCount();
  return Math.max(0, PREORDER.limit - count);
}
