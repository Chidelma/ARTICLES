package main

import (
	"encoding/json"
	"errors"
)

// @Service
type ArticleRecordsService struct {
	dataSource DataSource
}

func (service *ArticleRecordsService) Names() (ArticleIndex, error) {
	prepared := service.prepare()
	rows, failure := service.dataSource.Query("SELECT name FROM articles ORDER BY name COLLATE NOCASE LIMIT 1000", []any{})
	articles, unreadable := service.decode(rows)
	return service.index(articles), errors.Join(prepared, failure, unreadable)
}

func (service *ArticleRecordsService) Find(name string) (Article, error) {
	prepared := service.prepare()
	rows, failure := service.dataSource.Query("SELECT name, text FROM articles WHERE name = ?", []any{name})
	articles, unreadable := service.decode(rows)
	return service.first(articles, errors.Join(prepared, failure, unreadable))
}

func (service *ArticleRecordsService) Store(article Article) (Article, error) {
	prepared := service.prepare()
	_, failure := service.dataSource.Execute("INSERT INTO articles (name, text) VALUES (?, ?) ON CONFLICT (name) DO UPDATE SET text = excluded.text", []any{article.Name, article.Text})
	return article, errors.Join(prepared, failure)
}

func (service *ArticleRecordsService) prepare() error {
	_, failure := service.dataSource.Execute("CREATE TABLE IF NOT EXISTS articles (name TEXT PRIMARY KEY, text TEXT NOT NULL)", []any{})
	return failure
}

func (service *ArticleRecordsService) decode(rows any) ([]Article, error) {
	articles := []Article{}
	encoded, failure := json.Marshal(rows)
	return articles, errors.Join(failure, json.Unmarshal(encoded, &articles))
}

func (service *ArticleRecordsService) index(articles []Article) ArticleIndex {
	names := []string{}
	for _, article := range articles {
		names = append(names, article.Name)
	}
	return ArticleIndex{Names: names}
}

func (service *ArticleRecordsService) first(articles []Article, failure error) (Article, error) {
	if failure == nil && len(articles) == 0 {
		return Article{}, &ArticleNotFound{}
	}
	return append(articles, Article{})[0], failure
}
