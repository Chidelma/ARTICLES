# Articles

A small wiki. You can list, read and edit articles.

## State

An example app, still early. It runs on one computer for development:

- Listing, reading and editing work, and have tests.
- There is no sign-in, no delete and no release.
- It is not deployed anywhere, and is not ready for a public network.

It is also an example of an app built with:

- **KYCKR** for the back end (`server/`, written in Go),
- **KWYCKR** for the front end (`client/`),
- **DuVay** for the user interface (pinned source in `vendor/duvay`).

## Anyone can write

There is no sign-in. Everyone who can reach the server can read and change
every article. Do not put it on a public network. Sign-in is a later item.

## What you need

- The `yckr` command with KYCKR and KWYCKR from their `develop` branches.
  There is no published release yet, so you build them from source.
  Then tell each command below where your two builds are:

  ```bash
  export KYCKR=/full/path/to/kyckr KWYCKR=/full/path/to/kwyckr
  ```
- Go and Bun.
- Node.js for the browser test.

## Run

The articles are kept in an SQLite file. Create an empty one:

```bash
mkdir -p data && touch data/articles.db
```

Tell the server where it is. This writes the `.env` file, which git ignores:

```bash
echo "ARTICLES_DATABASE_URL=sqlite://$PWD/data/articles.db" > .env
```

Start the back end, then the front end, in two terminals:

```bash
yckr --k --k-path "$KYCKR" serve
```

```bash
yckr --kw --kw-path "$KWYCKR" serve
```

The front end prints its address when it is ready.

## Test

The service tests and the browser test write test articles into the database
that `.env` names. Point `.env` at a spare file before you run them.

```bash
bun install
```

```bash
yckr --k --k-path "$KYCKR" test --coverage
```

```bash
yckr --kw --kw-path "$KWYCKR" test --coverage
```

The browser test needs a running app. Set `ARTICLES_URL` to the address of the
front end (the default is `http://127.0.0.1:8080`). It writes test articles, so use a spare database file.

```bash
bunx playwright install chromium
```

```bash
bun run test:browser
```

## Pages and service

| Page | Address |
| --- | --- |
| List | `/` |
| Read | `/:name` |
| Edit | `/edit/:name` |

| Request | Result |
| --- | --- |
| `GET /api/articles` | `{"names": [...]}`, at most 1000 |
| `GET /api/articles/{name}` | `{"name", "text"}`, or 404 |
| `PUT /api/articles/{name}` with `{"text"}` | saves the article |

A name has 1 to 80 letters (A to Z), numbers, hyphens or underscores. It starts
with a letter or number (else 400). A text has at most 65536 bytes (else 413).
Spaces and other letters are not allowed, because KWYCKR pages cannot send them
in an address yet.

## Change the DuVay files

The pages load one script and one style sheet, built from `vendor/duvay` and
the copied components in `ui/`. After you change them, run this and put the new
SHA-256 values in `client/manifest.json`:

```bash
bun run duvay
```

## Later

- Sign-in.
- Delete an article.
- A list longer than 1000 names.

## Licence

MIT. See [LICENSE](LICENSE). DuVay has its own MIT licence in
`vendor/duvay/LICENSE`.
