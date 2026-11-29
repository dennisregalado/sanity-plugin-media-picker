# sanity-plugin-media-picker

A Sanity Studio `media` array field plugin with a unified single/multi picker UI and adaptive preview density.

## Features

- **Unified empty state** with full-width, side-by-side buttons for every allowed media type (e.g. **Add Image** / **Add Video**).
- **Single & multi aware:** automatically reads `validation: (rule) => rule.max(n)`, `options.max`, or `options.single` and hides add buttons once the limit is reached.
- **No drag handle on single fields:** when a field allows only one item, the reorder handle is hidden since there is nothing to sort.
- **Adaptive preview density:**
  - `1–3` items → `detail` (73×73)
  - `4–5` items → `default` (33×33)
  - `6+` items → `compact` (25×25)
- **Configurable members:** defaults to Sanity `image` (with hotspot + `altText`) and `video`, or pass your own `of` array members.

## Installation

```sh
bun add sanity-plugin-media-picker
```

## Usage

Register the plugin in `sanity.config.ts`:

```ts
import {defineArrayMember, defineConfig} from 'sanity'
import {mediaPicker} from 'sanity-plugin-media-picker'

export default defineConfig({
  // ...
  plugins: [
    // Uses default image + video members
    mediaPicker(),

    // Or pass custom array members
    // mediaPicker({of: [customImage, defineArrayMember({type: 'video'})]}),
  ],
})
```

Use the `media` field type in any schema:

```ts
import {defineField} from 'sanity'

// Single media slot (add buttons hide automatically once 1 item is added)
defineField({
  name: 'media',
  title: 'Media',
  type: 'media',
  validation: (rule) => rule.max(1),
})

// Multi-media gallery / pair / collage
defineField({
  name: 'gallery',
  title: 'Gallery',
  type: 'media',
  validation: (rule) => rule.min(1).max(4),
})
```

## Development

```sh
bun install
bun run typecheck
bun run lint
bun run test
bun run build
```

## License

[MIT](LICENSE)
