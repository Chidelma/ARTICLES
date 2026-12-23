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
	const statement = "SELECT name FROM articles ORDER BY name COLLATE NOCASE LIMIT 1000"
	rows, failure := service.rowsOf(statement, []any{})
	return service.index(rows), failure
}

func (service *ArticleRecordsService) Find(name string) (Article, error) {
	const statement = "SELECT name, text FROM articles WHERE name = ?"
	rows, failure := service.rowsOf(statement, []any{name})
	return service.first(rows, failure)
}

func (service *ArticleRecordsService) Store(article Article) (Article, error) {
	const statement = "INSERT INTO articles (name, text) VALUES (?, ?) ON CONFLICT (name) DO UPDATE SET text = excluded.text"
	return article, service.write(statement, []any{article.Name, article.Text})
}

func (service *ArticleRecordsService) write(statement string, values []any) error {
	if failure := service.prepare(); failure != nil {
		return failure
	}
	_, failure := service.dataSource.Execute(statement, values)
	return failure
}

func (service *ArticleRecordsService) rowsOf(statement string, values []any) ([]Article, error) {
	if failure := service.prepare(); failure != nil {
		return nil, failure
	}
	return service.decode(service.dataSource.Query(statement, values))
}

func (service *ArticleRecordsService) prepare() error {
	const table = "CREATE TABLE IF NOT EXISTS articles (name TEXT PRIMARY KEY, text TEXT NOT NULL)"
	_, failure := service.dataSource.Execute(table, []any{})
	return failure
}

func (service *ArticleRecordsService) decode(rows any, failure error) ([]Article, error) {
	if failure != nil {
		return nil, failure
	}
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
