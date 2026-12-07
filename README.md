# haweb

EN: This is the source code repository for the official [Czechoslovak Game Archive](https://herniarchiv.cz/) website.

CS: Toto je repozitář zdrojového kódu oficiálních webových stránek pro [Československý herní archiv](https://herniarchiv.cz/).

## Developing

We wrote this website in SvelteKit.

To set up the project, clone the repository and run these commands:

```bash
# set up submodules
./update_submodules.sh

# install dependencies
npm install --force

# run dev server
npm run dev
```

## Deployment

To release a new version on herniarchiv.cz, run the deploy script:

```bash
./ops/deploy.sh
```

The script asks for your password on the herniarchiv.cz server.

## Searching the website

The search uses several Pagefind indexes. `src/lib/searchIndexes.ts` lists them. `src/routes/pagefind` serves each index at `/pagefind/<index>/`.

`npm run build` also runs `scripts/build_search_index.ts`. This script builds the Pagefind indexes of the website's pages into `build/search-index`. It crawls the built server, so every page that the site links to is searchable, prerendered or not.

To exclude a page from the search, return `hideFromSearch: true` from its load function. To exclude parts of a page, mark them with `data-pagefind-ignore`.

Pages about content that fans made, such as the Bulánci maps, are in a separate index. There are many of these pages. In the main index, they would rank above the pages about them. To put a page in the fan-content index, return `fanContentPageData` from its load function.

The dev server serves the index of the last build. To try the search in development, run `npm run build` once.

## Searching the collection

The search also includes public assets from rhinventory. These assets have their own Pagefind index, separate from the index of the website. The asset index comes from rhinventory's `/public-search.json`. `src/routes/pagefind` serves it from `ASSET_INDEX_DIR` at `/pagefind/collection/`.

To build the asset index locally, run the command below. For a local rhinventory, set `INVENTORY_ORIGIN=http://127.0.0.1:5000`.

```bash
npm run build:asset-index
```

On the server, `haweb-asset-index.timer` from [hernihistorie/infra](https://github.com/hernihistorie/infra) rebuilds the asset index every night. To set up the timer:

1. Deploy rhinventory with `/public-search.json`.
2. Run the hhbox playbook in the infra repository. The playbook configures the timer and the directory for the index.
3. Deploy haweb with `./ops/deploy.sh`. The script also restarts haweb with that directory mounted.
4. Build the first index with `sudo systemctl start haweb-asset-index.service`.

When an asset becomes private, it stays in the index until the next rebuild. Its page is not accessible, though. To remove the asset from the index sooner, rebuild the index immediately:

```bash
sudo systemctl start haweb-asset-index.service
```

## Large files

Some files are too large for the repository or the server, for example the Bulánci maps (`/projects/bulanci/maps/files/<id>.eap`). These files are on coruscant, the NAS, in the home directory of its user `haweb`.

A route first checks that it may send such a file. Then `serveCoruscantFile()` in `src/lib/server/coruscant.ts` sends it. In production, nginx on hhbox sends the file from a read-only mount of that home directory (`CORUSCANT_X_ACCEL_REDIRECT`, see [hernihistorie/infra](https://github.com/hernihistorie/infra)).

To add a collection:

1. Put its directory in that home directory on coruscant. For the Bulánci maps, `deploy_maps.py` in bulanci-map-sorter uploads them.
2. Serve its files from a route, for example `src/routes/projects/bulanci/maps/files`.

In development, set `CORUSCANT_DIR` to a local directory with the same layout as that home directory. For example, use a directory with a `bulanci-maps` symlink to `_MAPS_` in bulanci-map-sorter:

```bash
CORUSCANT_DIR=/path/to/coruscant npm run dev
```

The Play button on the page of a map loads the Bulánci web player from `/play/bulanci/` with the file of the map. The player is not part of the website. Its source is in `player/` in [hernihistorie/bulanci](https://github.com/hernihistorie/bulanci).

In production, nginx serves the player. In development, the dev server proxies `/play/bulanci/` to the server of the player. So run `npm run serve` in `player/` together with `npm run dev`. If the player server runs at an address other than `http://localhost:8080`, set `BULANCI_PLAYER_URL`.

## Data from spreadsheets

You can import an OpenDocument spreadsheet (`.ods`) from the repository with `?sheet`. The import gives the first sheet as data: the text of each cell, with its formatting, background and merged cells. `odsSheet()` in `src/lib/vite/odsSheet.ts` reads the spreadsheet at build time. So the spreadsheet stays the source of the data that the website shows.

The TV hry project (`/projects/tv-hry/games/`) uses this method. Its games, and the pages for each game, game family and property, come from the spreadsheet of the article _Televizní hry 100x jinak_: `src/data/articles/130-100x-jinak/src/srovnani-obvodu-tv-tenisy.ods`. `src/data/tv-hry/games.server.ts` turns the columns of this spreadsheet into games. It turns the rows into properties and the "Rodina her" row into game families.

To update the pages, replace the file. The code finds games and properties by their row and column labels, not by their position. The build fails if these labels are missing or if two games get the same address.

The comparison page (`/projects/tv-hry/comparison/`) shows all games together. It shortens the values of the spreadsheet into marks: icons and abbreviations, with a legend.

- `src/data/tv-hry/classify.ts` reads the wording of the values of each property and selects their marks.
- `marks.ts` lists the marks.
- `src/routes/projects/tv-hry/markLooks.ts` sets how each mark looks.

A newer spreadsheet may contain a value with wording that `classify.ts` does not know. The comparison shows such a value as "not classified yet". A warning lists the value when the site builds, or in development when the page first opens. Use this warning to give the value its marks in `classify.ts`.

## Contributing

If you think you can improve our website, open an issue or talk with us on the [RetroHerna + Herní archiv Discord server](https://discord.gg/9jajeqZ).

## Scripts

`scripts/buffer_to_blog.ts` is a CLI. It converts scheduled Facebook posts on [Buffer](https://buffer.com/) into the source code of a blog post.

```bash
npx tsx scripts/buffer_to_blog.ts
```

After you run it, edit the source code. Make sure that it fits the formal style of our blog. Add components such as `<Arrow />`.
