import { AppError } from "../../errors.js";
import { readJson, updateJson } from "../../db/json-store.js";
import { newId, requireEmail, requireString } from "../../lib/validate.js";
import type {
  Article,
  ArticleDetail,
  ArticleEngagementBody,
  ArticleWithStats,
  Comment,
  CreateArticleBody,
  CreateCommentBody,
  Like,
  Share,
} from "./article.types.js";

async function getArticleOrThrow(id: string): Promise<Article> {
  const articles = await readJson<Article[]>("articles");
  const article = articles.find((item) => item.id === id);
  if (!article) {
    throw new AppError(404, "Article not found");
  }
  return article;
}

async function withStats(article: Article): Promise<ArticleWithStats> {
  const [likes, shares, comments] = await Promise.all([
    readJson<Like[]>("likes"),
    readJson<Share[]>("shares"),
    readJson<Comment[]>("comments"),
  ]);

  return {
    ...article,
    likeCount: likes.filter((like) => like.articleId === article.id).length,
    shareCount: shares.filter((share) => share.articleId === article.id).length,
    commentCount: comments.filter((comment) => comment.articleId === article.id)
      .length,
  };
}

export const articleService = {
  async list(): Promise<ArticleWithStats[]> {
    const articles = await readJson<Article[]>("articles");
    return Promise.all(articles.map(withStats));
  },

  async get(id: string): Promise<ArticleDetail> {
    const article = await getArticleOrThrow(id);
    const comments = (await readJson<Comment[]>("comments")).filter(
      (comment) => comment.articleId === id,
    );
    return { ...(await withStats(article)), comments };
  },

  async create(body: CreateArticleBody): Promise<Article> {
    const article: Article = {
      id: newId("art"),
      title: requireString(body.title, "title"),
      summary: requireString(body.summary, "summary"),
      body: requireString(body.body, "body"),
      publishedAt: new Date().toISOString(),
    };

    await updateJson<Article[]>("articles", (current) => [article, ...current]);
    return article;
  },

  async addComment(articleId: string, body: CreateCommentBody): Promise<Comment> {
    await getArticleOrThrow(articleId);
    const comment: Comment = {
      id: newId("cmt"),
      articleId,
      name: requireString(body.name, "name"),
      email: requireEmail(body.email),
      body: requireString(body.body, "body"),
      createdAt: new Date().toISOString(),
    };

    await updateJson<Comment[]>("comments", (current) => [...current, comment]);
    return comment;
  },

  async like(articleId: string, body: ArticleEngagementBody): Promise<Like> {
    await getArticleOrThrow(articleId);
    const email = requireEmail(body.email);
    const likes = await readJson<Like[]>("likes");
    const existing = likes.find(
      (like) => like.articleId === articleId && like.email === email,
    );
    if (existing) {
      throw new AppError(409, "This email already liked the article");
    }

    const like: Like = {
      id: newId("like"),
      articleId,
      email,
      createdAt: new Date().toISOString(),
    };
    await updateJson<Like[]>("likes", (current) => [...current, like]);
    return like;
  },

  async share(articleId: string, body: ArticleEngagementBody): Promise<Share> {
    await getArticleOrThrow(articleId);
    const share: Share = {
      id: newId("share"),
      articleId,
      email: requireEmail(body.email),
      createdAt: new Date().toISOString(),
    };
    await updateJson<Share[]>("shares", (current) => [...current, share]);
    return share;
  },
};
