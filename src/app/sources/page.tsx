import { SOURCES } from "@/lib/sources";
import { getArticles } from "@/lib/store";
import SourcesClient from "./SourcesClient";

export default function SourcesPage() {
  const articles = getArticles().slice(0, 20);
  return <SourcesClient sources={SOURCES} articles={articles} />;
}