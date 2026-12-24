# Posy demo

Build a bouquet, pick an art style, wrap it and write a letter. Runs entirely in the browser.

- 67 flowers and greens, 13 art styles, 11 wrap shapes, 16 papers
- Drag, resize and turn any flower
- "Surprise me" picks from 32 ready-made bouquets
- Works on phones and laptops

This is a demo: it does not send letters or store anything outside your own browser.

## Run it locally
```
python -m http.server 8000
```
Then open http://localhost:8000

## Files
- `index.html`: the page, its styles and controls
- `art.js`: arranges the bouquet and paints the art styles
- `flat.js`: the flat illustration style
- `img/`: flowers, wraps and ties

Built with plain HTML, CSS and JavaScript canvas.
