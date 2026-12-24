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
    Assert.equals(true, articles.loaded)
  }

  async testInitializeNamesTheEditTab() {
    this.articlesClient = { getArticle: async () => ({ name: 'One', text: '' }) }
    await this._articlesAt('/edit/One').initialize()
    Assert.equals('Edit One · Articles', document.title)
  }

  async testSaveMarksTheArticleSaved() {
    this.articlesClient = { putArticle: async (name, draft) => ({ name, text: draft.text }) }
    const articles = this.construct(ArticlesService)
    articles.textTyped({ target: { value: '100%' } })
    await articles.save()
    Assert.equals(true, articles.saved)
    Assert.equals('100%', articles.text)
  }

  testNameTypedIsUsedByCreate() {
    let address = ''
    globalThis.location = /** @type {Location} */ (/** @type {unknown} */ ({ assign: (value) => { address = value } }))
    const articles = this._idleArticles()
    articles.nameTyped({ target: { value: ' Two-words ' } })
    articles.create()
    Assert.equals('/edit/Two-words', address)
  }

  testTextTypedClearsTheSavedMark() {
    const articles = this._idleArticles()
    articles.saved = true
    articles.textTyped({ target: { value: 'x' } })
    Assert.equals(false, articles.saved)
  }

  testCreateIgnoresAnEmptyName() {
    let visits = 0
    globalThis.location = /** @type {Location} */ (/** @type {unknown} */ ({ assign: () => { visits += 1 } }))
    this._idleArticles().create()
    Assert.equals(0, visits)
  }

  testCreateExplainsARefusedName() {
    globalThis.location = /** @type {Location} */ (/** @type {unknown} */ ({ assign: () => {} }))
    const articles = this._idleArticles()
    articles.nameTyped({ target: { value: 'two words' } })
    articles.create()
    Assert.equals(true, articles.problem.startsWith('A name uses'))
  }

  testReadHrefEncodesTheName() {
    const articles = this._idleArticles()
    articles.name = 'Two words'
    Assert.equals('/Two%20words', articles.readHref())
  }

  testEditHrefEncodesTheName() {
    const articles = this._idleArticles()
    articles.name = 'Two words'
    Assert.equals('/edit/Two%20words', articles.editHref())
  }

  _idleArticles() {
    this.articlesClient = {}
    return this.construct(ArticlesService)
  }

  /** @param {string} path */
  _articlesAt(path) {
    globalThis.location = /** @type {Location} */ ({ pathname: path })
    globalThis.document = /** @type {Document} */ ({ title: '' })
    return this.construct(ArticlesService)
  }
}
