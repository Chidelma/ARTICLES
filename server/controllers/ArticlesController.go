package main

// @RequestRoute("/api/articles")
// @Public
// @NeedsAll
type ArticlesController struct {
	articlesService *ArticlesService
}

// @GetRoute
func (controller *ArticlesController) GetArticles() (ArticleIndex, error) {
	return controller.articlesService.List()
}

// @GetRoute("/{name}")
func (controller *ArticlesController) GetArticle(
	// @FromPath
	name string,
) (Article, error) {
	return controller.articlesService.Read(name)
}

// @PutRoute("/{name}")
func (controller *ArticlesController) PutArticle(
	// @FromPath
	name string,
	// @FromBody
	draft ArticleDraft,
) (Article, error) {
	return controller.articlesService.Save(Article{Name: name, Text: draft.Text})
}
