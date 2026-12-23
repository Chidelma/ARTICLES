@Test(ArticlesTestSetup, {"partition":"tests"})
export default class ArticlesServiceTest {
  /** @type {ArticlesClient} */
  @Fake
  articlesClient

  async testInitializeListsTheNames() {
    this.articlesClient = { getArticles: async () => ({ names: ['One'] }) }
    const articles = this._articlesAt('/')
    await articles.initialize()
    Assert.equals('/One', articles.entries[0].href)
  }

  async testInitializeMarksAMissingName() {
    this.articlesClient = { getArticle: async () => { throw Behaviors.httpError(404, null) } }
    const articles = this._articlesAt('/Nobody')
    await articles.initialize()
    Assert.equals(true, articles.missing)
  }

  async testSaveMarksTheArticleSaved() {
    this.articlesClient = { putArticle: async (name, draft) => ({ name, text: draft.text }) }
    const articles = this.construct(ArticlesService)
    articles.textTyped({ target: { value: '100%' } })
    await articles.save()
    Assert.equals(true, articles.saved)
    Assert.equals('100%', articles.text)
  }

  testNameTypedKeepsTheName() {
    const articles = this.construct(ArticlesService)
    articles.nameTyped({ target: { value: 'Two words' } })
    Assert.equals('Two words', articles.typedName)
  }

  testTextTypedClearsTheSavedMark() {
    const articles = this.construct(ArticlesService)
    articles.saved = true
    articles.textTyped({ target: { value: 'x' } })
    Assert.equals(false, articles.saved)
  }

  testCreateIgnoresAnEmptyName() {
    const articles = this.construct(ArticlesService)
    articles.create()
    Assert.equals('', articles.typedName)
  }

  testReadHrefEncodesTheName() {
    const articles = this.construct(ArticlesService)
    articles.name = 'Two words'
    Assert.equals('/Two%20words', articles.readHref())
  }

  testEditHrefEncodesTheName() {
    const articles = this.construct(ArticlesService)
    articles.name = 'Two words'
    Assert.equals('/edit/Two%20words', articles.editHref())
  }

  /** @param {string} path */
  _articlesAt(path) {
    globalThis.history?.replaceState?.(null, '', path)
    globalThis.location = /** @type {Location} */ ({ pathname: path })
    return this.construct(ArticlesService)
  }
}
