package main

type ArticleTextTooLarge struct{}

func (failure *ArticleTextTooLarge) Error() string {
	return "article text too large"
}
