import { Plus, Trash2 } from 'lucide-react'

import { Button, IconButton, Input } from '@/components/ui'
import type { IngredientRow } from './share-recipe-validation'

export interface IngredientRepeaterProps {
  rows: IngredientRow[]
  onChange: (id: string, value: string) => void
  onAdd: () => void
  onRemove: (id: string) => void
  disabled?: boolean
}

export function IngredientRepeater({
  rows,
  onChange,
  onAdd,
  onRemove,
  disabled = false,
}: IngredientRepeaterProps) {
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {rows.map((row, index) => (
          <li key={row.id} className="flex items-end gap-2">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <label
                htmlFor={`share-ingredient-${index}`}
                className="text-small font-bold text-brown"
              >
                Bahan {index + 1}
              </label>
              <Input
                id={`share-ingredient-${index}`}
                name={`ingredient-${index}`}
                value={row.value}
                placeholder="Contoh: 500 gram ayam kampung"
                maxLength={200}
                disabled={disabled}
                onChange={(event) => onChange(row.id, event.target.value)}
              />
            </div>
            <IconButton
              label={`Hapus bahan ${index + 1}`}
              icon={<Trash2 aria-hidden="true" className="h-4 w-4" />}
              disabled={disabled || rows.length <= 1}
              onClick={() => onRemove(row.id)}
            />
          </li>
        ))}
      </ul>
      <div>
        <Button type="button" variant="secondary" size="sm" disabled={disabled} onClick={onAdd}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          Tambah bahan
        </Button>
      </div>
    </div>
  )
}

export interface StepRepeaterProps {
  rows: { id: string; value: string }[]
  onChange: (id: string, value: string) => void
  onAdd: () => void
  onRemove: (id: string) => void
  disabled?: boolean
}

export function StepRepeater({
  rows,
  onChange,
  onAdd,
  onRemove,
  disabled = false,
}: StepRepeaterProps) {
  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-col gap-3">
        {rows.map((row, index) => (
          <li key={row.id} className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="mt-3 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface text-small font-bold text-brown"
            >
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <label htmlFor={`share-step-${index}`} className="text-small font-bold text-brown">
                Langkah {index + 1}
              </label>
              <textarea
                id={`share-step-${index}`}
                name={`step-${index}`}
                value={row.value}
                rows={2}
                maxLength={500}
                placeholder="Tulis langkah memasak secara berurutan."
                disabled={disabled}
                onChange={(event) => onChange(row.id, event.target.value)}
                className="block w-full rounded-sm border border-field-border bg-white px-3 py-2 text-body text-ink transition-colors duration-fast placeholder:text-muted/70 hover:border-brown disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted"
              />
            </div>
            <IconButton
              label={`Hapus langkah ${index + 1}`}
              icon={<Trash2 aria-hidden="true" className="h-4 w-4" />}
              disabled={disabled || rows.length <= 1}
              onClick={() => onRemove(row.id)}
              className="mt-7"
            />
          </li>
        ))}
      </ol>
      <div>
        <Button type="button" variant="secondary" size="sm" disabled={disabled} onClick={onAdd}>
          <Plus aria-hidden="true" className="h-4 w-4" />
          Tambah langkah
        </Button>
      </div>
    </div>
  )
}
