import {AddIcon} from '@sanity/icons/Add'
import {ImageIcon} from '@sanity/icons/Image'
import {PlayIcon} from '@sanity/icons/Play'
import {Button, Card, Flex, Stack, Text} from '@sanity/ui'
import {createContext, type ReactElement, useCallback, useContext, useMemo} from 'react'
import type {
  ArrayInputFunctionsProps,
  ArrayOfObjectsInputProps,
  ArraySchemaType,
  ItemProps,
  RenderPreviewCallbackProps,
  SchemaType,
} from 'sanity'

import {
  createKey,
  getMaxItems,
  getPreviewLayout,
  isMediaSchemaType,
  shouldDisableSorting,
  withSortableDisabled,
} from './rules'

/**
 * Number of items in the nearest media field. `ItemProps` doesn't say how many siblings an
 * item has, so `MediaPickerInput` passes the count down to `MediaPickerItem` this way.
 */
const MediaItemCountContext = createContext<number | undefined>(undefined)

/**
 * Evens out the spacing around a single item's media. Studio's `detail` preview has 8px padding
 * on every side, but its fixed height equals the media size, so the top and bottom padding
 * collapse while the left padding stays: the media sits 13px from the item's left edge and 5px
 * from its top and bottom. That's hidden behind the drag handle when there are several items,
 * but looks lopsided on a lone item, so for one item the left padding goes.
 *
 * `detail-preview` is Studio markup, not public API. If Studio renames it, this rule stops
 * matching and the preview keeps Studio's default spacing.
 */
const SINGLE_ITEM_STYLE_ID = 'sanity-plugin-media-picker-single-item'
const SINGLE_ITEM_CSS = `[data-media-picker-single-item] [data-testid="detail-preview"]{padding-left:0}`

function iconForMember(member: SchemaType) {
  if (member.name === 'image' || member.type?.name === 'image') return ImageIcon
  if (member.name === 'video' || member.name === 'mux.video') return PlayIcon
  return AddIcon
}

function MediaArrayFunctions<Item extends {_key: string}, S extends ArraySchemaType>(
  props: ArrayInputFunctionsProps<Item, S>,
): ReactElement | null {
  const {onItemAppend, onValueCreate, readOnly, schemaType, value} = props
  const maxItems = getMaxItems(schemaType)
  const count = value?.length ?? 0
  const atLimit = maxItems !== undefined && count >= maxItems

  if (readOnly || atLimit) return null

  return (
    <Flex gap={2} style={{width: '100%'}}>
      {schemaType.of.map((member) => (
        <Button
          key={member.name}
          icon={iconForMember(member)}
          mode="ghost"
          tone="default"
          text={`Add ${member.title || member.name}`}
          style={{flex: 1}}
          onClick={() => onItemAppend(onValueCreate(member as never))}
        />
      ))}
    </Flex>
  )
}

export function MediaPickerInput(props: ArrayOfObjectsInputProps): ReactElement {
  const {
    onItemAppend,
    onItemOpen,
    path,
    readOnly,
    renderDefault,
    renderPreview,
    schemaType,
    value,
  } = props
  const items = value ?? []

  const itemCount = items.length
  const previewLayout = getPreviewLayout(itemCount)
  // With one item (or a field that only allows one) there is nothing to reorder, so turn
  // sorting off for the list. Item drag handles are hidden by `MediaPickerItem` (registered by
  // the plugin), which reads the item count from `MediaItemCountContext`.
  const disableSorting = shouldDisableSorting(schemaType, itemCount)
  const listSchemaType = useMemo(
    () => (disableSorting ? withSortableDisabled(schemaType) : schemaType),
    [disableSorting, schemaType],
  )

  const handleRenderPreview = useCallback(
    (previewProps: RenderPreviewCallbackProps) =>
      renderPreview({
        ...previewProps,
        layout: previewProps.layout === 'media' ? 'media' : previewLayout,
      }),
    [previewLayout, renderPreview],
  )

  const handleAdd = useCallback(
    (typeName: string) => {
      const key = createKey()
      onItemAppend({
        _type: typeName,
        _key: key,
      } as Parameters<typeof onItemAppend>[0])
      onItemOpen([...path, {_key: key}])
    },
    [onItemAppend, onItemOpen, path],
  )

  if (items.length === 0) {
    return (
      <Stack gap={2}>
        <Card padding={3} radius={2} border tone="default">
          <Text size={1} muted>
            Choose media
          </Text>
        </Card>
        {!readOnly && (
          <Flex gap={2} style={{width: '100%'}}>
            {schemaType.of.map((member) => (
              <Button
                key={member.name}
                icon={iconForMember(member)}
                mode="ghost"
                tone="default"
                text={`Add ${member.title || member.name}`}
                style={{flex: 1}}
                onClick={() => handleAdd(member.name)}
              />
            ))}
          </Flex>
        )}
      </Stack>
    )
  }

  return (
    <MediaItemCountContext.Provider value={itemCount}>
      {/* React hoists this into <head> once, however many media fields render it. */}
      <style href={SINGLE_ITEM_STYLE_ID} precedence="default">
        {SINGLE_ITEM_CSS}
      </style>
      <div data-media-picker-single-item={itemCount === 1 ? '' : undefined}>
        {renderDefault({
          ...props,
          schemaType: listSchemaType,
          arrayFunctions: MediaArrayFunctions,
          renderPreview: handleRenderPreview,
        })}
      </div>
    </MediaItemCountContext.Provider>
  )
}

/**
 * Form item middleware: hides the drag handle on items in a media field that holds only one
 * item, or that only allows one (`rule.max(1)`, `options.max: 1` or `options.single`).
 * Sanity reads `sortable` from the item's `parentSchemaType`, which comes from form state
 * rather than the input's props, so it has to be overridden at the item level.
 */
export function createMediaPickerItem(typeName: string) {
  return function MediaPickerItem(props: ItemProps): ReactElement {
    const {parentSchemaType, renderDefault} = props
    const itemCount = useContext(MediaItemCountContext)
    const shouldDisable =
      parentSchemaType !== undefined &&
      isMediaSchemaType(parentSchemaType, typeName) &&
      // Without a count (not rendered by `MediaPickerInput`), only the field's limit applies.
      shouldDisableSorting(parentSchemaType as ArraySchemaType, itemCount ?? Infinity)

    const itemProps = useMemo(
      () =>
        shouldDisable
          ? {...props, parentSchemaType: withSortableDisabled(parentSchemaType as ArraySchemaType)}
          : props,
      [parentSchemaType, props, shouldDisable],
    )

    return renderDefault(itemProps as ItemProps)
  }
}
