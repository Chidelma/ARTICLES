package main

// @Service
// @NeedsAll
type ArticlesService struct {
	articleRules   *ArticleRulesService
	articleRecords *ArticleRecordsService
}

func (service *ArticlesService) List() (ArticleIndex, error) {
	return service.articleRecords.Names()
}

func (service *ArticlesService) Read(name string) (Article, error) {
	return service.readChecked(name, service.articleRules.CheckName(name))
}

func (service *ArticlesService) Save(article Article) (Article, error) {
	return service.storeChecked(article, service.articleRules.Check(article))
}

func (service *ArticlesService) readChecked(name string, failure error) (Article, error) {
	if failure != nil {
		return Article{}, failure
	}
	return service.articleRecords.Find(name)
}

func (service *ArticlesService) storeChecked(article Article, failure error) (Article, error) {
	if failure != nil {
		return Article{}, failure
	}
	return service.articleRecords.Store(article)
}
