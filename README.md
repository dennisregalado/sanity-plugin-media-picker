# sanity-plugin-media-picker

A Sanity Studio `media` array field plugin with a unified single/multi picker UI and adaptive preview density.

## Features

- **Unified empty state** with full-width, side-by-side buttons for every allowed media type (e.g. **Add Image** / **Add Video**).
- **Single & multi aware:** automatically reads `validation: (rule) => rule.max(n)`, `options.max`, or `options.single` and hides add buttons once the limit is reached.
- **No drag handle when there is nothing to sort:** the reorder handle is hidden while a field holds a single item, and on fields that allow only one item. A single item's media preview gets even spacing on the left, top and bottom.
- **Adaptive preview density:**
  - `1–3` items → `detail` (73×73)
  - `4–5` items → `default` (33×33)
  - `6+` items → `compact` (25×25)
- **Configurable members:** defaults to Sanity `image` (with hotspot + `altText`) and `video`, or pass your own `of` array members.

## Compatibility

| Plugin version | Sanity Studio                                | React     | Node.js                    |
| -------------- | -------------------------------------------- | --------- | -------------------------- |
| After `0.3.0`  | v6.27+ and v7 (`sanity@^6.27.0 \|\| ^7.0.0`) | `^19.2.2` | `>=22.12`                  |
| `0.3.0`        | v7 (`sanity@^7.0.0`)                         | `^19.3.1` | `>=22.21`                  |
| `0.2.x`        | v6                                           | 18 or 19  | `>=20.19 <22` or `>=22.12` |

## Installation

```sh
bun add sanity-plugin-media-picker
```

`@sanity/ui` and `@sanity/icons` are dependencies of the plugin, on the same major versions as `sanity`, so you don't need to install them yourself.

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

### Releasing

1. Bump `"version"` in `package.json` in your PR.
2. Merge it to `main`. The **Publish** workflow publishes that version to npm with provenance via trusted publishing, then tags `v<version>` and creates a GitHub release. Merges without a version bump publish nothing. Prerelease versions (e.g. `1.0.0-beta.1`) publish under the `next` dist-tag. To retry a failed publish, run **Publish** from the Actions tab.

## License

[MIT](LICENSE)
