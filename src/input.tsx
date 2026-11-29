import {AddIcon} from '@sanity/icons/Add'
import {ImageIcon} from '@sanity/icons/Image'
import {PlayIcon} from '@sanity/icons/Play'
import {Button, Card, Flex, Stack, Text} from '@sanity/ui'
import {type ReactElement, useCallback} from 'react'
import type {
  ArrayInputFunctionsProps,
  ArrayOfObjectsInputProps,
  ArraySchemaType,
  RenderPreviewCallbackProps,
  SchemaType,
} from 'sanity'

import {createKey, getMaxItems, getPreviewLayout} from './rules'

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
          <Text size={1} muted align="center">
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

  return renderDefault({
    ...props,
    arrayFunctions: MediaArrayFunctions,
    renderPreview: handleRenderPreview,
  })
}
