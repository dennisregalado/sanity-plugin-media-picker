import {definePlugin} from 'sanity'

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
export const mediaPicker = definePlugin<MediaPickerPluginOptions | void>((options) => ({
  name: 'media-picker',
  schema: {
    types: [createMediaSchemaType(options ?? undefined)],
  },
}))

export {MediaPickerInput} from './input'
export {createKey, getMaxItems, getPreviewLayout} from './rules'
export {createMediaSchemaType, defaultImageMember, type MediaPickerPluginOptions} from './schema'
