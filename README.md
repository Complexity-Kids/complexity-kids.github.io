# Complexity Kids

The website for complexitykids.org. Plain HTML, CSS, and JavaScript, with no build step: open `index.html` in a browser to see it.

| File | What it is |
| --- | --- |
| `index.html` | Home page: moving drawing, About and Calendar |
| `series-six-water-lessons.html` | Water course and its six lessons |
| `water.html` | The earlier address of the water course. It leads to the new one, `/series-six-water-lessons` (GitHub Pages shows a page without its `.html`) |
| `books.html` | Children's Books Advancing Complexity Thinking: the searchable list, the 17 ideas, and the team. Adults see a version of its own, in `#adult`; the sections with the class `young` are for the other age groups |
| `books.css`, `adult-books.js` | What each version of the books page leaves out, and the layout, figures, search, and charts of the adult version |
| `books-words.js` | The 17 ideas in words for ages 0 to 5, 6 to 8, 9 to 12, and 13 to 18 |
| `/game-no-look-hoops` | Not a folder here. No-Look Hoops, the typing game, is a page of its own, served from the [game-no-look-hoops](https://github.com/Complexity-Kids/game-no-look-hoops) repository on the same domain |
| `donate.html` | The Donate page, in the menu |
| `newsletter.html`, `contact.html` | Linked in every footer, under Stay in touch |
| `grown-ups.html` | Privacy, for parents and educators, with a switch to stop counting visits. Linked in every footer |
| `visits.js` | Counts visits with Google Analytics. Set `ID` to the Measurement ID of this site. The typing game does not load it |
| `styles.css` | Colors, type, and layout for every page |
| `looks.css` | The looks for ages 6 to 8, 9 to 12, 13 to 18, and adults. Ages 0 to 5 use `styles.css` alone |
| `age.js` | The age choice. The mascot of each version asks for it in a speech balloon: the large mascot on the home page, and a small one in the corner of every other page. On the home page, the large mascot shrinks into the corner once a version is chosen or the balloon is closed. The balloon is open on the page where a visitor arrives, on every visit, and folded on the pages after that. It remembers the choice and sets the look on every page. Until a visitor chooses, the site shows the version for ages 6 to 8. Links that end in `?age=adult` or `?age=9-12` also set it |
| `marks/` | The logo mark for each look |
| `mascots/` | The mascot for each look: a brain for the younger ones, and a neuron for adults |
| `web.js` | The network to pull on, at the top of the home page for ages 9 to 12 |
| `neurons.js`, `neurons-terms.js` | The network of terms at the top of the home page for adults |
| `sitemap.xml`, `robots.txt` | For search engines: the list of pages, and leave to read them all. Add a line to the sitemap for each new page |
| `404.html` | Shown at an address that does not exist |
| `share.jpg`, `logo.png`, `icon.svg`, `icon.png` | The picture shown when someone shares a link, the logo for search engines and phones, and the small tab icon. After changing the tab icon, raise the `?v=` number in every page, so that browsers load the new one |
| `CNAME`, `.nojekyll` | Settings for GitHub Pages: the domain, and serving the files as they are |
| `events.js` | The adventures in the calendar. Add or change them here |
| `calendar.js` | Draws the calendar from `events.js` |
| `signup.js` | Sign-up for the water lessons. The days are in `series-six-water-lessons.html` |
| `art.js` | All the drawings |
| `hero.js`, `finder.js` | The moving drawing and the book search |
| `books.js` | A saved copy of the Google Sheet with the books. The page shows it first, then reads the sheet itself, so edit the sheet to change the list |
| `covers/` | Book covers, named by their Google Drive id. A cover that is not here is loaded from Drive |
| `team/` | Photos of the people who made the list of books |

## Rules

- Every page suits each age group in its words, not only in its look. Text that differs goes in elements of the class `for`, with the looks that show it: `<span class="for crayon badge">`. The looks are `crayon` (ages 0 to 5), `badge` (6 to 8), `network` (9 to 12), `poster` (13 to 18), and `classic` (adults). Each text needs all five, or a group sees nothing there. Dates, places, and what the privacy page promises have to say the same at every age. In `events.js`, the texts for younger visitors are under `ages`.
- The copyright line in the footer names the organization that runs the program. Nothing else on this site may name it, and nothing may link to it. Check the text, page titles, descriptions, image descriptions, and links after every change.
- Each page's head says what the page may load (Content-Security-Policy): files of this site, and Google Analytics. Only `books.html` may also reach Google for its sheet and missing covers. A new outside service, such as a donation button, has to be added there or it will not load.
- Each page's head has its own title, description, and full address, for search engines and shared links. The lesson dates are also in the head of `series-six-water-lessons.html`.
- The header and footer are repeated in every page. Change them in all seven.

## License

© 2024–2026 Complexity Group. EIN 41-3439836

The code, drawings, and text of this website are free software: you can redistribute them and modify them under the terms of the GNU General Public License, version 3, as published by the Free Software Foundation. They come without any warranty. The full text is in [LICENSE](LICENSE).

**The name and the logo are not covered.** The GNU General Public License does not apply to:

- the name "Complexity Kids"
- the Complexity Kids logo in any version, including the G mark: `mark.svg`, `icon.svg`, `icon.png`, `logo.png`, the logo in `share.jpg`, and everything in `marks/`

All rights to them are reserved. The license gives no permission to use them, including as trademarks (section 7(e) of the license). If you share a modified version of this website, replace the name and the logo with your own.

Some files belong to others or have terms of their own, and the license does not apply to them either:

- `fonts/`: the SIL Open Font License 1.1 and the notices in [fonts/LICENSES.txt](fonts/LICENSES.txt)
- `covers/`: book covers, which belong to their publishers and artists
- `team/`: photos of people, which may not be reused without their permission
