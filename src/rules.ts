import type {ArraySchemaType, GeneralPreviewLayoutKey, SchemaType} from 'sanity'

interface RuleSpec {
  flag?: string
  constraint?: unknown
}

interface ValidationRuleLike {
  _rules?: RuleSpec[]
}

/**
 * Resolves the maximum item count for a media array field from either:
 * 1. `options.single === true` (returns `1`)
 * 2. `options.max` (number)
 * 3. `validation: (rule) => rule.max(n)` rules on the schema type
 */
export function getMaxItems(schemaType: ArraySchemaType): number | undefined {
  const options = schemaType.options as {single?: boolean; max?: number} | undefined
  if (options?.single) return 1
  if (typeof options?.max === 'number') return options.max

  const validation = schemaType.validation
  if (!validation) return undefined

  const rules = Array.isArray(validation) ? validation : [validation]
  let max: number | undefined

  for (const rule of rules) {
    const specs = (rule as ValidationRuleLike | undefined)?._rules
    if (!Array.isArray(specs)) continue
    for (const spec of specs) {
      if (spec.flag === 'max' && typeof spec.constraint === 'number') {
        max = max === undefined ? spec.constraint : Math.min(max, spec.constraint)
      }
    }
  }

  return max
}

export function createKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 12)
  }
  return Math.random().toString(36).slice(2, 14)
}

/**
 * Picks a preview density based on how many items are in the field:
 * - 1–3 items: `'detail'` (73×73)
 * - 4–5 items: `'default'` (33×33)
 * - 6+ items: `'compact'` (25×25)
 */
export function getPreviewLayout(itemCount: number): GeneralPreviewLayoutKey {
  if (itemCount <= 3) return 'detail'
  if (itemCount <= 5) return 'default'
  return 'compact'
}

/** True when `schemaType` is (or extends) the registered media array type `typeName`. */
export function isMediaSchemaType(schemaType: SchemaType, typeName: string): boolean {
  let current: SchemaType | undefined = schemaType
  while (current) {
    if (current.name === typeName) return true
    current = current.type
  }
  return false
}

/**
 * True when a media field has nothing to reorder: it holds at most one item, or it only
 * allows one (`rule.max(1)`, `options.max: 1` or `options.single`).
 */
export function shouldDisableSorting(schemaType: ArraySchemaType, itemCount: number): boolean {
  return itemCount <= 1 || getMaxItems(schemaType) === 1
}

/** Returns a copy of an array schema type with `options.sortable` set to `false`. */
export function withSortableDisabled<T extends ArraySchemaType>(schemaType: T): T {
  if (schemaType.options?.sortable === false) return schemaType
  return {...schemaType, options: {...schemaType.options, sortable: false}}
}
