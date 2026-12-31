# Slice of my year

A free year-end cake that people fill with their own moments, then cut open one slice at a time.

## Run it

```sh
npm install
npm run dev      # local site that reloads as you edit
npm test         # share link and saved cake checks
npm run build    # writes the finished site to dist/
```

Needs Node 22.12 or newer.

## Where things are

Built with [Svelte](https://svelte.dev) and Vite.

| Path                                       | What it does                                         |
| ------------------------------------------ | ---------------------------------------------------- |
| `src/App.svelte`                           | The whole page, start reading here                   |
| `src/lib/evening.svelte.js`                | What is happening now: candles, slices, wish         |
| `src/components/Cake.svelte`               | Draws the cake from its slices, toppings and candles |
| `src/components/Panel.svelte`              | The words and buttons under the cake                 |
| `src/components/Editor.svelte`             | Make or edit a cake                                  |
| `src/lib/pictures.js`                      | The cake, receipt and wish images                    |
| `src/lib/film.js`, `src/lib/storyboard.js` | Makes the video, and what happens in it              |
| `src/lib/link.js`, `src/lib/storage.js`    | Share links and saved cakes                          |
| `src/lib/geometry.js`                      | The maths behind each slice                          |

To add a flavour, edit `src/lib/flavours.js`. To add a topping, edit `src/lib/toppings.js`.

Keep the `kek-` storage keys in `src/lib/storage.js` and the link format in `src/lib/link.js` as they are. Cakes people have already saved or shared depend on them.

## Netlify

`netlify.toml` tells Netlify to run the checks, build the site and publish `dist`. If a check fails, the last good version stays online. Connect the repository and there is nothing else to set.

`netlify/functions/count.js` counts how many people have made a cake, once per browser. Open `/count` on the live site to see the number. It is kept in Netlify Blobs and needs no setup. It does not run with `npm run dev`.

`netlify.toml` also lists what the page may load, such as Google Fonts. Anything new from another site has to be added there first.
