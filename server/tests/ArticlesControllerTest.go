package main

import (
	"errors"
	"strings"
)

// @Test(ArticlesTestSetup, {"partition":"tests"})
type ArticlesControllerTest struct {
	behaviors *BehaviorContext
}

func (test *ArticlesControllerTest) controller() *ArticlesController {
	return &ArticlesController{articlesService: &ArticlesService{
		articleRules:   &ArticleRulesService{},
		articleRecords: &ArticleRecordsService{},
	}}
}

func (test *ArticlesControllerTest) TestASavedArticleIsReadBack() error {
	saved, failure := test.controller().PutArticle("Saved-one", ArticleDraft{Text: "first"})
	read, readFailure := test.controller().GetArticle("Saved-one")
	Assert.Equals("first", saved.Text)
	Assert.Equals("first", read.Text)
	return errors.Join(failure, readFailure)
}

func (test *ArticlesControllerTest) TestASecondSaveReplacesTheText() error {
	_, failure := test.controller().PutArticle("Twice", ArticleDraft{Text: "old"})
	_, secondFailure := test.controller().PutArticle("Twice", ArticleDraft{Text: "new"})
	read, readFailure := test.controller().GetArticle("Twice")
	Assert.Equals("new", read.Text)
	return errors.Join(failure, secondFailure, readFailure)
}

func (test *ArticlesControllerTest) TestTheListHoldsASavedName() error {
	_, failure := test.controller().PutArticle("Listed", ArticleDraft{Text: "x"})
	index, listFailure := test.controller().GetArticles()
	Assert.Equals(true, strings.Contains(strings.Join(index.Names, ","), "Listed"))
	return errors.Join(failure, listFailure)
}

func (test *ArticlesControllerTest) TestAMissingNameIsNotFound() error {
	_, failure := test.controller().GetArticle("No-such-article")
	var missing *ArticleNotFound
	Assert.Equals(true, errors.As(failure, &missing))
	return nil
}

func (test *ArticlesControllerTest) TestATooLargeTextIsRefused() error {
	_, failure := test.controller().PutArticle("Large", ArticleDraft{Text: strings.Repeat("a", 65537)})
	var tooLarge *ArticleTextTooLarge
	Assert.Equals(true, errors.As(failure, &tooLarge))
	return nil
}

func (test *ArticlesControllerTest) TestABadNameIsRefused() error {
	_, failure := test.controller().PutArticle("../secret", ArticleDraft{Text: "x"})
	var refused *ArticleNameRefused
	Assert.Equals(true, errors.As(failure, &refused))
	return nil
}

func (test *ArticlesControllerTest) TestPercentTextComesBackUnchanged() error {
	const text = "100% sure, %s and %20"
	_, failure := test.controller().PutArticle("Percent", ArticleDraft{Text: text})
	read, readFailure := test.controller().GetArticle("Percent")
	Assert.Equals(text, read.Text)
	return errors.Join(failure, readFailure)
}

func (test *ArticlesControllerTest) TestAMissingArticleHasAPublicCode() {
	Assert.Equals("article-not-found", (&ArticlesErrorHandler{}).Missing(&ArticleNotFound{}).Code)
}

func (test *ArticlesControllerTest) TestARefusedNameHasAPublicCode() {
	Assert.Equals("article-name-refused", (&ArticlesErrorHandler{}).BadName(&ArticleNameRefused{}).Code)
}

func (test *ArticlesControllerTest) TestATooLargeTextHasAPublicCode() {
	Assert.Equals("article-text-too-large", (&ArticlesErrorHandler{}).TooLarge(&ArticleTextTooLarge{}).Code)
}

func (test *ArticlesControllerTest) TestANameWithASpaceIsRefused() error {
	_, failure := test.controller().PutArticle("two words", ArticleDraft{Text: "x"})
	var refused *ArticleNameRefused
	Assert.Equals(true, errors.As(failure, &refused))
	return nil
}
