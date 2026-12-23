package main

type ArticleNotFound struct{}

func (failure *ArticleNotFound) Error() string {
	return "article not found"
}
