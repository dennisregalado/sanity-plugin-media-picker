import {ImageIcon} from '@sanity/icons/Image'
import {type ArrayOfType, defineArrayMember, defineField, defineType} from 'sanity'

import {MediaPickerInput} from './input'

export interface MediaPickerPluginOptions {
  /** Schema type name registered in Studio (defaults to `'media'`). */
  name?: string
  /** Display title in Studio (defaults to `'Media'`). */
  title?: string
  /**
   * Array member types allowed in the picker.
   * Defaults to an `image` (with hotspot + `altText`) and a `video` reference.
   */
  of?: ArrayOfType[]
}

export const defaultImageMember = defineArrayMember({
  type: 'image',
  title: 'Image',
  icon: ImageIcon,
  fields: [
    defineField({
      type: 'string',
      name: 'altText',
      title: 'Alternative text',
    }),
  ],
  options: {
    hotspot: true,
  },
  preview: {
    select: {
      altText: 'altText',
      image: 'asset',
    },
    prepare({altText, image}) {
      return {
        title: 'Image',
        subtitle: altText,
        media: image,
      }
    },
  },
})

export function createMediaSchemaType(options?: MediaPickerPluginOptions) {
  const name = options?.name ?? 'media'
  const title = options?.title ?? 'Media'
  const of = options?.of ?? [defaultImageMember, defineArrayMember({type: 'video'})]

  return defineType({
    name,
    title,
    type: 'array',
    options: {
      direction: 'vertical',
    } as Record<string, unknown>,
    of,
    components: {
      input: MediaPickerInput,
    },
  })
}
