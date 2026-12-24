@Service
export default class ArticlesService {
  static _rootPath = '/'
  static _editPrefix = '/edit/'
  static _missingStatus = 404
  static _siteName = 'Articles'
  static _titleSeparator = ' · '
  static _editTitleStart = 'Edit '
  static _namePattern = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/
  static _nameRule = 'A name uses letters A to Z, numbers, - and _. It starts with a letter or number.'
  static _failureText = 'Something went wrong. Please try again.'
  /** @type {ArticlesClient} */
  @Needs
  articlesClient
  /** @type {{ name: string, href: string }[]} */
  entries = []
  isEmpty = false
  name = ''
  text = ''
  _typed = ''
  found = false
  missing = false
  loaded = false
  saved = false
  problem = ''
  _typedName = ''

  @OnStart
  async initialize() {
    await this._open(location.pathname)
  }

  /** @param {Event} event */
  nameTyped(event) {
    this._typedName = this._valueOf(event)
  }

  /** @param {Event} event */
  textTyped(event) {
    this._typed = this._valueOf(event)
    this.saved = false
  }

  create() {
    this._visit(this._typedName.trim())
  }

  async save() {
    await this._write()
  }

  /** @returns {string} */
  readHref() {
    return this._readHrefOf(this.name)
  }

  /** @returns {string} */
  editHref() {
    return this._editHrefOf(this.name)
  }

  /** @param {string} path */
  async _open(path) {
    if (path === ArticlesService._rootPath) {
      await this._list()
      return
    }
    const name = this._nameIn(path)
    document.title = this._tabTitleOf(path, name)
    await this._load(name)
  }

  /** @param {string} path @param {string} name @returns {string} */
  _tabTitleOf(path, name) {
    const page = `${this._titleStartOf(path)}${name}`
    return `${page}${ArticlesService._titleSeparator}${ArticlesService._siteName}`
  }

  /** @param {string} path @returns {string} */
  _titleStartOf(path) {
    return path.startsWith(ArticlesService._editPrefix) ? ArticlesService._editTitleStart : ''
  }

  /** @param {Event} event @returns {string} */
  _valueOf(event) {
    return /** @type {HTMLInputElement} */ (event.target).value
  }

  /** @param {string} name */
  _visit(name) {
    if (ArticlesService._namePattern.test(name)) {
      location.assign(this._editHrefOf(name))
      return
    }
    this.problem = ArticlesService._nameRule
  }

  /** @param {string} name @returns {string} */
  _readHrefOf(name) {
    return `${ArticlesService._rootPath}${encodeURIComponent(name)}`
  }

  /** @param {string} name @returns {string} */
  _editHrefOf(name) {
    return `${ArticlesService._editPrefix}${encodeURIComponent(name)}`
  }

  /** @param {string} path @returns {string} */
  _nameIn(path) {
    return decodeURIComponent(String(path.replace(/\/+$/, '').split(ArticlesService._rootPath).pop()))
  }

  _list() {
    return this.articlesClient.getArticles().then(
      (index) => this._show(index.names),
      (error) => this._fail(error),
    )
  }

  /** @param {string[]} names */
  _show(names) {
    this.entries = names.map((name) => ({ name, href: this._readHrefOf(name) }))
    this.isEmpty = names.length === 0
  }

  /** @param {string} name */
  _load(name) {
    this.name = name
    return this.articlesClient.getArticle(name).then(
      (article) => this._fill(article),
      (error) => this._failLoad(error),
    )
  }

  /** @param {Article} article */
  _fill(article) {
    this.text = article.text
    this._typed = article.text
    this.found = true
    this.loaded = true
  }

  /** @param {unknown} error */
  _failLoad(error) {
    if (Behaviors.errorStatus(error) === ArticlesService._missingStatus) {
      this.missing = true
      this.loaded = true
      return
    }
    this._fail(error)
  }

  _write() {
    this.saved = false
    this.problem = ''
    return this.articlesClient.putArticle(this.name, { text: this._typed }).then(
      (article) => this._keep(article),
      (error) => this._fail(error),
    )
  }

  /** @param {Article} article */
  _keep(article) {
    this._fill(article)
    this.saved = true
  }

  /** @param {unknown} error */
  _fail(error) {
    const refused = { invalid: { message: ArticlesService._nameRule } }[Object(error).code]
    this.problem = Object.assign({ message: ArticlesService._failureText }, refused, Behaviors.errorBody(error)).message
  }
}
