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

The submodule `src/data/magdb-transcriptions` is a private repository. If you do not have access to it, `./update_submodules.sh` shows a warning, and the site builds without the magazine transcriptions.

The build does not need the submodule `src/data/bulanci-map-sorter`. If it is not checked out, the build shows a warning, and the site builds without the Bulánci maps, authors and websites. The deploy needs this submodule: `./update_submodules.sh` stops if it cannot fetch it, and the Dockerfile copies `maps_images/` from it. In code, read its files with `import.meta.glob` (see `src/data/bulanci/mapSorter.server.ts`), not with a static import. A static import of a missing file fails the build.

## Deployment

To release a new version on herniarchiv.cz, run the deploy script:

```bash
./ops/deploy.sh
```

The script asks for your password on the herniarchiv.cz server.

## Searching the website

The search uses several Pagefind indexes. `src/lib/searchIndexes.ts` lists them. `src/routes/pagefind` serves each index at `/pagefind/<index>/`.

`npm run build` also runs `scripts/build_site_indexes.ts`. This script builds the Pagefind indexes of the website's pages into `build/search-index`. It crawls the built server, so every page that the site links to is searchable, prerendered or not.

To exclude a page from the search, return `hideFromSearch: true` from its load function. To exclude parts of a page, mark them with `data-pagefind-ignore`.

Pages about content that fans made, such as the Bulánci maps, are in a separate index. There are many of these pages. In the main index, they would rank above the pages about them. To put a page in the fan-content index, return `fanContentPageData` from its load function.

## Sitemap

The same crawl writes `build/sitemap.xml`, and `src/routes/sitemap.xml` serves it at `/sitemap.xml`. `static/robots.txt` refers search engines to it. The sitemap lists every page that search engines can index. It leaves out pages that have `noindex`, and pages whose canonical address (see `src/routes/+layout.svelte`) is a different address. Posts and interviews also get a `<lastmod>` date from their `og:article:published_time` or `og:article:modified_time` meta tags.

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

### Files for download

To offer a large file for download, upload it with `npm run nas`:

```bash
npm run nas -- upload --to bulanci/versions bulanci_v1.82.exe   # one or more files
npm run nas -- upload --as bulanci/versions/editor.zip editor-final.zip
npm run nas -- upload --dry-run --to bulanci/versions *.exe     # show what would change
npm run nas -- check                                            # check all the files on the NAS
```

For each file, the tool writes a `.json` file in `src/data/nas-files/`, for example `src/data/nas-files/bulanci/versions/bulanci_v1.82.exe.json` for the name `bulanci/versions/bulanci_v1.82.exe`. Commit these files. Each file has its own `.json` file, so two branches that add files do not conflict.

The website serves the file at `/download/<name>`, and the browser saves it under the last part of the name. To link to the file from a page, import its `.json` file and give it to `<NasDownload>`. After the upload, the tool prints this code for you to paste:

```svelte
<script lang="ts">
    import NasDownload from "#lib/components/NasDownload.svelte";
    import bulanciV182Exe from "$src/data/nas-files/bulanci/versions/bulanci_v1.82.exe.json";
</script>

<NasDownload file={bulanciV182Exe} title={{ cs: "verzi 1.82", en: "version 1.82" }} />
```

On the NAS, the tool stores each file by its content, at `blobs/blake3/<first 2 characters>/<BLAKE3>`. A stored file never changes. To put a different file under an existing name, add `--replace`. The old file stays on the NAS. The tool sends the files with rsync over SSH to `nas.herniarchiv.cz`, port 7722. Then it uses `sudo` there to store them and check their SHA-256, so it may ask for your password. The tool writes the `.json` files only after a good upload. `npm run test:nas` tests the tool.

### Other collections

The Bulánci maps have their own route (`src/routes/projects/bulanci/maps/files`) and their own upload script (`deploy_maps.py` in bulanci-map-sorter).

In development, set `CORUSCANT_DIR` to a local directory with the same layout as that home directory. For example, use a directory with a `bulanci-maps` symlink to `_MAPS_` in bulanci-map-sorter:

```bash
CORUSCANT_DIR=/path/to/coruscant npm run dev
```

To put files for download into that directory, add `--local /path/to/coruscant` to `npm run nas -- upload`. This also writes their `.json` files, but does not put the files on the NAS. `npm run nas -- check` finds such files.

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
