export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/micometa-chat";

export const OPEN_CHAT_EVENT = "micometa-open-chat";
export const RECOMMENDER_TAB_EVENT = "micometa-recommender-tab";

export type RecommenderTab = "recomendador" | "beaufort";

export function openChatWithPrompt(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}

export function scrollToRecommender(tab: RecommenderTab = "recomendador") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(RECOMMENDER_TAB_EVENT, { detail: { tab } }));
  const el = document.getElementById("recomendador");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/recomendador/";
  }
}
