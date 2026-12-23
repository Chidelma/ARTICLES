@Service
export default class ArticlesService {
  static _rootPath = '/'
  static _editPrefix = '/edit/'
  static _missingStatus = 404
  static _failureText = 'Something went wrong. Please try again.'
  /** @type {ArticlesClient} */
  @Needs
  articlesClient
  /** @type {{ name: string, href: string }[]} */
  entries = []
  isEmpty = false
  name = ''
  text = ''
  typed = ''
  found = false
  missing = false
  saved = false
  problem = ''
  typedName = ''

  @OnStart
  async initialize() {
    await this._open(location.pathname)
  }

  /** @param {Event} event */
  nameTyped(event) {
    this.typedName = this._valueOf(event)
  }

  /** @param {Event} event */
  textTyped(event) {
    this.typed = this._valueOf(event)
    this.saved = false
  }

  create() {
    this._visit(this.typedName.trim())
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
    await this._load(this._nameIn(path))
  }

  /** @param {Event} event @returns {string} */
  _valueOf(event) {
    return /** @type {HTMLInputElement} */ (event.target).value
  }

  /** @param {string} name */
  _visit(name) {
    if (name) location.assign(this._editHrefOf(name))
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
    return decodeURIComponent(path.replace(/\/+$/, '').split(ArticlesService._rootPath).pop() ?? '')
  }

  async _list() {
    try {
      this._show((await this.articlesClient.getArticles()).names)
    } catch (error) {
      this._fail(error)
    }
  }

  /** @param {string[]} names */
  _show(names) {
    this.entries = names.map((name) => ({ name, href: this._readHrefOf(name) }))
    this.isEmpty = names.length === 0
  }

  /** @param {string} name */
  async _load(name) {
    this.name = name
    try {
      this._fill(await this.articlesClient.getArticle(name))
    } catch (error) {
      this._failLoad(error)
    }
  }

  /** @param {Article} article */
  _fill(article) {
    this.text = article.text
    this.typed = article.text
    this.found = true
  }

  /** @param {unknown} error */
  _failLoad(error) {
    if (Behaviors.errorStatus(error) === ArticlesService._missingStatus) {
      this.missing = true
      return
    }
    this._fail(error)
  }

  async _write() {
    this.saved = false
    this.problem = ''
    try {
      this._fill(await this.articlesClient.putArticle(this.name, { text: this.typed }))
      this.saved = true
    } catch (error) {
      this._fail(error)
    }
  }

  /** @param {unknown} error */
  _fail(error) {
    this.problem = Behaviors.errorBody(error)?.message ?? ArticlesService._failureText
  }
}
