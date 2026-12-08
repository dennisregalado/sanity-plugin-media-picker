# Changelog

## 0.3.0

### Breaking changes

- **Requires Sanity Studio v7.** Peer dependencies are now `sanity@^7.0.0`, `react@^19.3.1` and `react-dom@^19.3.1`. Studio v6 is no longer supported; stay on `0.2.x` for v6.
- Requires Node.js 22.21 or later (`engines.node: ">=22.21"`), the same as Studio v7.

### Changes

- The drag handle is now hidden whenever a media field holds a single item, not only on fields limited to one item (`rule.max(1)`, `options.max: 1`, `options.single`). It comes back as soon as a second item is added.
- A field showing a single item now has even spacing around the media preview: the same gap on the left as above and below (5px each, instead of 13px on the left). Studio's `detail` preview keeps its left padding even though its top and bottom padding collapse, which looked lopsided without a drag handle. The fix targets Studio's `detail-preview` markup; if a future Studio release changes it, the preview falls back to Studio's default spacing.
- New export: `shouldDisableSorting(schemaType, itemCount)`, which returns `true` when a media field has nothing to reorder.

## 0.2.0

- Left-aligned empty state.
- Drag handle hidden on fields limited to one item.

## 0.1.0

- Initial release.
