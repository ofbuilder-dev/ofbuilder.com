# Screenshots

Drop app screenshots in a folder named after the app slug, e.g.
`public/screenshots/life-in-the-uk/01.webp`, `02.webp` … (png, jpg or webp, sorted by file name).
They replace the illustrated screens on that app's page automatically.

Optional `captions.json` in the same folder:

```json
{ "poster": true, "captions": ["First frame caption", "Second frame caption"] }
```

- `captions` are used as the alt text and gallery caption for each file, in order.
- `poster: true` means the files are finished store graphics (9:16, with their own
  headline and phone mockup), so the site shows them as plain cards instead of
  putting them inside another phone frame.

The citizenship folders hold the Play Store "Passport" frames, resized to 720×1280 WebP.
