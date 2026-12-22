import '@sanity/ui/styles.css'

import {definePlugin} from 'sanity'

import {createMediaPickerItem} from './input'
import {createMediaSchemaType, type MediaPickerPluginOptions} from './schema'

/**
 * Registers the `media` array field type with a custom single/multi-aware media picker input.
 *
 * @example
 * ```ts
 * // sanity.config.ts
 * plugins: [mediaPicker()]
 *
 * // single media slot (auto-detected from `rule.max(1)`)
 * defineField({
 *   name: 'media',
 *   type: 'media',
 *   validation: (rule) => rule.max(1),
 * })
 *
 * // gallery / multi-media slot
 * defineField({
 *   name: 'media',
 *   type: 'media',
 *   validation: (rule) => rule.min(1).max(4),
 * })
 * ```
 */
export const mediaPicker = definePlugin<MediaPickerPluginOptions | void>((options) => {
  const schemaType = createMediaSchemaType(options ?? undefined)
  return {
    name: 'media-picker',
    schema: {
      types: [schemaType],
    },
    form: {
      components: {
        // Hides the drag handle on items in single-item media fields
        item: createMediaPickerItem(schemaType.name),
      },
    },
  }
})

export {createMediaPickerItem, MediaPickerInput} from './input'
export {
  createKey,
  getMaxItems,
  getPreviewLayout,
  isMediaSchemaType,
  shouldDisableSorting,
  withSortableDisabled,
} from './rules'
export {createMediaSchemaType, defaultImageMember, type MediaPickerPluginOptions} from './schema'
