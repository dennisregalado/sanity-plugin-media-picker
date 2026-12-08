import type {ArraySchemaType} from 'sanity'
import {describe, expect, it} from 'vitest'

import {
  getMaxItems,
  getPreviewLayout,
  isMediaSchemaType,
  mediaPicker,
  shouldDisableSorting,
  withSortableDisabled,
} from './index'

describe('mediaPicker', () => {
  it('registers the default media array schema type', () => {
    const plugin = mediaPicker()
    expect(plugin.name).toBe('media-picker')
    const types = plugin.schema?.types
    expect(Array.isArray(types)).toBe(true)
    const mediaType = Array.isArray(types) ? types[0] : undefined
    expect(mediaType?.name).toBe('media')
    expect(mediaType?.type).toBe('array')
  })

  it('supports a custom type name', () => {
    const plugin = mediaPicker({name: 'customMedia'})
    const types = plugin.schema?.types
    expect(Array.isArray(types) && types[0]?.name).toBe('customMedia')
  })

  it('registers a form item component', () => {
    const plugin = mediaPicker()
    expect(typeof plugin.form?.components?.item).toBe('function')
  })
})

describe('getMaxItems', () => {
  it('reads options.single as 1', () => {
    const schemaType = {options: {single: true}} as unknown as ArraySchemaType
    expect(getMaxItems(schemaType)).toBe(1)
  })

  it('reads options.max', () => {
    const schemaType = {options: {max: 4}} as unknown as ArraySchemaType
    expect(getMaxItems(schemaType)).toBe(4)
  })

  it('detects rule.max(n) from validation rules', () => {
    const schemaType = {
      validation: [
        {
          _rules: [
            {flag: 'min', constraint: 1},
            {flag: 'max', constraint: 2},
          ],
        },
      ],
    } as unknown as ArraySchemaType
    expect(getMaxItems(schemaType)).toBe(2)
  })

  it('returns undefined when no max is configured', () => {
    const schemaType = {} as unknown as ArraySchemaType
    expect(getMaxItems(schemaType)).toBeUndefined()
  })
})

describe('getPreviewLayout', () => {
  it('uses detail for 1 to 3 items', () => {
    expect(getPreviewLayout(1)).toBe('detail')
    expect(getPreviewLayout(2)).toBe('detail')
    expect(getPreviewLayout(3)).toBe('detail')
  })

  it('uses default for 4 to 5 items', () => {
    expect(getPreviewLayout(4)).toBe('default')
    expect(getPreviewLayout(5)).toBe('default')
  })

  it('uses compact for 6+ items', () => {
    expect(getPreviewLayout(6)).toBe('compact')
    expect(getPreviewLayout(25)).toBe('compact')
  })
})

describe('isMediaSchemaType', () => {
  it('matches the type itself and field types that extend it', () => {
    const media = {name: 'media'}
    const field = {name: 'heroMedia', type: media}
    expect(isMediaSchemaType(media as never, 'media')).toBe(true)
    expect(isMediaSchemaType(field as never, 'media')).toBe(true)
    expect(isMediaSchemaType({name: 'gallery', type: {name: 'array'}} as never, 'media')).toBe(
      false,
    )
  })
})

describe('shouldDisableSorting', () => {
  const multi = {options: {max: 4}} as unknown as ArraySchemaType
  const single = {options: {single: true}} as unknown as ArraySchemaType

  it('disables sorting when the field holds one item or none', () => {
    expect(shouldDisableSorting(multi, 0)).toBe(true)
    expect(shouldDisableSorting(multi, 1)).toBe(true)
  })

  it('keeps sorting when a multi-item field holds two or more items', () => {
    expect(shouldDisableSorting(multi, 2)).toBe(false)
    expect(shouldDisableSorting({} as unknown as ArraySchemaType, 5)).toBe(false)
  })

  it('always disables sorting on a field that only allows one item', () => {
    expect(shouldDisableSorting(single, Infinity)).toBe(true)
  })
})

describe('withSortableDisabled', () => {
  it('sets options.sortable to false and keeps other options', () => {
    const schemaType = {
      name: 'media',
      options: {direction: 'vertical'},
    } as unknown as ArraySchemaType
    const result = withSortableDisabled(schemaType)
    expect(result.options).toEqual({direction: 'vertical', sortable: false})
    expect(schemaType.options).toEqual({direction: 'vertical'})
  })
})
