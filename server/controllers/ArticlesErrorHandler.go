package main

// @ErrorHandler
type ArticlesErrorHandler struct{}

// @HandlesError
// @ResponseStatus(404)
func (handler *ArticlesErrorHandler) Missing(failure *ArticleNotFound) Problem {
	return Problem{Code: "article-not-found", Message: "No article has this name."}
}

// @HandlesError
// @ResponseStatus(400)
func (handler *ArticlesErrorHandler) BadName(failure *ArticleNameRefused) Problem {
	return Problem{Code: "article-name-refused", Message: "Use 1 to 80 letters (A to Z), numbers, hyphens or underscores. Start with a letter or number."}
}

// @HandlesError
// @ResponseStatus(413)
func (handler *ArticlesErrorHandler) TooLarge(failure *ArticleTextTooLarge) Problem {
	return Problem{Code: "article-text-too-large", Message: "The text is longer than 65536 bytes."}
}
