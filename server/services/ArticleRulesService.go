package main

import (
	"errors"
	"regexp"
)

// @Service
type ArticleRulesService struct{}

func (service *ArticleRulesService) Check(article Article) error {
	return errors.Join(service.CheckName(article.Name), service.checkText(article.Text))
}

func (service *ArticleRulesService) CheckName(name string) error {
	return service.matchName(name)
}

func (service *ArticleRulesService) matchName(name string) error {
	const allowed = `^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$`
	if !regexp.MustCompile(allowed).MatchString(name) {
		return &ArticleNameRefused{}
	}
	return nil
}

func (service *ArticleRulesService) checkText(text string) error {
	const mostBytes = 65536
	if len(text) > mostBytes {
		return &ArticleTextTooLarge{}
	}
	return nil
}
