import type { APIRoute } from "astro";
import { FEATURES } from "@/config";
import { getPublishedPosts, postDescription, postUrl } from "@/utils/content";

// Pagefind needs WebAssembly and a built index, so `astro dev` and browsers that block
// WebAssembly cannot use it. The search page then fetches this plain copy of the posts and
// matches keywords itself. It stays out of the page's HTML because it holds every post body.
export function getStaticPaths() {
  return FEATURES.search ? [{ params: { fallback: "search-fallback" } }] : [];
}

export const GET: APIRoute = async () => {
  const posts = (await getPublishedPosts()).map((post) => ({
    title: post.data.title,
    description: postDescription(post),
    url: postUrl(post),
    terms: post.data.categories.join(" "),
    body: post.body ?? ""
  }));

  return new Response(JSON.stringify(posts), {
    headers: {
      "Content-Type": "application/json; charset=utf-8"
    }
  });
};
