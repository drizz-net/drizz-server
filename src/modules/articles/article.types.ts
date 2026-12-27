export type Article = {
  id: string;
  title: string;
  summary: string;
  body: string;
  publishedAt: string;
};

export type CreateArticleBody = {
  title: string;
  summary: string;
  body: string;
};

export type Comment = {
  id: string;
  articleId: string;
  name: string;
  email: string;
  body: string;
  createdAt: string;
};

export type CreateCommentBody = {
  name: string;
  email: string;
  body: string;
};

export type Like = {
  id: string;
  articleId: string;
  email: string;
  createdAt: string;
};

export type Share = {
  id: string;
  articleId: string;
  email: string;
  createdAt: string;
};

export type ArticleEngagementBody = {
  email: string;
};

export type ArticleWithStats = Article & {
  likeCount: number;
  shareCount: number;
  commentCount: number;
};

export type ArticleDetail = ArticleWithStats & {
  comments: Comment[];
};
