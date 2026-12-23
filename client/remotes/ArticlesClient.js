@HTTPClient
export default class ArticlesClient {
  /** @returns {Promise<ArticleIndex | void>} */
  @GetRequest("/api/articles")
  async getArticles() {}

  /** @returns {Promise<Article | void>} */
  @GetRequest("/api/articles/{name}")
  async getArticle(@PathVariable("name") name) {}

  /** @returns {Promise<Article | void>} */
  @PutRequest("/api/articles/{name}")
  async putArticle(@PathVariable("name") name, @RequestBody draft) {}
}
