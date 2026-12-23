package main

type ArticleNameRefused struct{}

func (failure *ArticleNameRefused) Error() string {
	return "article name refused"
}
