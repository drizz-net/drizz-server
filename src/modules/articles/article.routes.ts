import { Router } from "express";
import { articleService } from "./article.service.js";
import type {
  ArticleEngagementBody,
  CreateArticleBody,
  CreateCommentBody,
} from "./article.types.js";

export const articleRouter = Router();

articleRouter.get("/", async (_req, res, next) => {
  try {
    res.json(await articleService.list());
  } catch (error) {
    next(error);
  }
});

articleRouter.get("/:id", async (req, res, next) => {
  try {
    res.json(await articleService.get(req.params.id));
  } catch (error) {
    next(error);
  }
});

articleRouter.post("/", async (req, res, next) => {
  try {
    const article = await articleService.create(req.body as CreateArticleBody);
    res.status(201).json(article);
  } catch (error) {
    next(error);
  }
});

articleRouter.post("/:id/comments", async (req, res, next) => {
  try {
    const comment = await articleService.addComment(
      req.params.id,
      req.body as CreateCommentBody,
    );
    res.status(201).json(comment);
  } catch (error) {
    next(error);
  }
});

articleRouter.post("/:id/likes", async (req, res, next) => {
  try {
    const like = await articleService.like(
      req.params.id,
      req.body as ArticleEngagementBody,
    );
    res.status(201).json(like);
  } catch (error) {
    next(error);
  }
});

articleRouter.post("/:id/shares", async (req, res, next) => {
  try {
    const share = await articleService.share(
      req.params.id,
      req.body as ArticleEngagementBody,
    );
    res.status(201).json(share);
  } catch (error) {
    next(error);
  }
});
