# Study hub

The page that links all my study sites: **https://michaeljrr.github.io/study/**

Plain HTML, CSS and JavaScript with no build step. The whole repo is public and is what gets published, so keep private notes and lecture files out of it.

| File | What |
|---|---|
| `sites.js` | **The list of sites. Usually the only file you edit.** |
| `assets/art.js` | The small step-through diagram on each card |
| `assets/hub.js` | Builds the cards, reads saved progress, theme button |
| `assets/style.css` | Design, light and dark |
| `tools/check.js` | Checks every entry in `sites.js` and that every link is live |

## Add a new study site

Do this after the new site is live on GitHub Pages, because the check opens its links.

1. **Add an entry** to `SITES` in `sites.js`. Cards appear in list order within their group.

   ```js
   {
     id: 'my-topic-study',          // repo name, so the link is michaeljrr.github.io/my-topic-study/
     group: 'courses',              // an id from GROUPS at the top of the file
     title: 'My Topic',
     code: 'SUTD 50.000',           // optional: course code
     about: 'One or two plain sentences on what it covers.',
     facts: ['12 topics', '80 questions'],                        // optional: two short counts
     links: [['Questions', 'quiz.html'], ['Flashcards', 'flashcards.html']],  // optional: up to 4 pages
     color: '#b45309',              // a mid-dark colour no other card uses
     art: 'myTopic',                // optional: see step 2
     progress: { key: 'mt.progress', total: 12, label: 'topics revised' },  // optional: see step 3
   },
   ```

   For a site hosted somewhere else, also set `url: 'https://…/'` (with the slash at the end). For a new group, add it to `GROUPS`.

2. **Give it a diagram** (recommended). In `assets/art.js`, write a function that returns 3 to 6 frames, each `{ svg, say }`, and add its name to `window.ART` at the bottom. Show one small idea from the subject, change one thing per frame, and make the **last frame the result**, because that is what shows when nothing is playing. The canvas is 400 × 170; draw with the `box`, `arrow`, `line` and `text` helpers and the classes `on` (active), `ok` (result) and `off` (ruled out). Without `art`, the card shows a simple read / try / check picture.

3. **Show progress** (optional). All the sites are on `michaeljrr.github.io`, so the hub can read what they save in the browser. `key` is the full localStorage key and must hold an object with one item per topic or problem. Two shapes work:

   | Saved as | Example | Setting |
   |---|---|---|
   | true / timestamp when done | `{"dns": true}` | no `min` needed |
   | a status level `s` | `{"two-sum": {"s": 2}}` | `min`: the lowest level that counts as done |

   `total` is the number of items. The bar stays hidden until something is done. This can't be tested locally with real data; set the key by hand in the browser console.

4. **Link back to the hub** from the new site. In sites built from the shared engine this is one line in `assets/js/core.js`, just before `side.append(scroll);` (copied sites already have it):

   ```js
   scroll.prepend(h('a', { class: 'nav-link hub-link', href: 'https://michaeljrr.github.io/study/' }, h('span', null, '← All study sites')));
   ```

5. **Check it**

   ```bash
   node tools/check.js                                    # must end with "bad 0"
   python -m http.server 8794 --bind 127.0.0.1            # then open http://127.0.0.1:8794
   ```

   Look at it at phone width (375 px) and desktop width, in light and dark, and hover over the card to play its diagram.

6. **Publish**

   ```bash
   git add -A && git commit -m "Add My Topic" && git push
   ```

   GitHub Pages updates in about a minute. Hard-refresh (Ctrl+Shift+R) if you still see the old page.

## Keeping it current

When a site gains or loses topics, problems or animations, update its `facts` and `progress.total` here. If a site renames a page that is in `links`, `tools/check.js` will report it.
