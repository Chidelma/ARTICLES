package main

import (
	"errors"
	"regexp"
	"strings"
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
	const allowed = `^[\p{L}\p{N}][\p{L}\p{N}_ -]{0,79}$`
	if !regexp.MustCompile(allowed).MatchString(name) || strings.HasSuffix(name, " ") {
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
