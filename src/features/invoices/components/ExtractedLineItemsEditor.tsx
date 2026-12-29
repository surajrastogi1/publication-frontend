import { Plus, Trash2 } from "lucide-react"
import {
  useFieldArray,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/input"
import type { InvoiceReviewFormValues } from "@/features/invoices/schemas/invoice-review.schema"
import { calculateInvoiceLineTotalCents, formatCentsAsInr } from "@/features/invoices/utils/invoice-totals"

interface ExtractedLineItemsEditorProps {
  control: Control<InvoiceReviewFormValues>
  register: UseFormRegister<InvoiceReviewFormValues>
  errors: FieldErrors<InvoiceReviewFormValues>
  disabled?: boolean
}

export function ExtractedLineItemsEditor({
  control,
  register,
  errors,
  disabled = false,
}: ExtractedLineItemsEditorProps) {
  const { fields, append, remove } = useFieldArray({ control, name: "items" })
  const watchedItems = useWatch({ control, name: "items" }) ?? []
  const itemsError = errors.items
  const listError = itemsError && !Array.isArray(itemsError) ? itemsError.message : undefined

  return (
    <section className="space-y-3" aria-labelledby="invoice-line-items-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900" id="invoice-line-items-title">
            Invoice line items
          </h2>
          <p className="text-xs text-muted-foreground">
            Enter MRP and discount; line totals preview the backend calculation.
          </p>
        </div>
        <Button
          disabled={disabled}
          onClick={() => append({
            book_name: "",
            isbn: "",
            quantity: 1,
            mrp: "0.00",
            discount_percent: "0",
          })}
          size="sm"
          type="button"
          variant="outline"
        >
          <Plus aria-hidden="true" />
          Add line item
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full min-w-[900px] border-collapse text-sm">
          <thead className="bg-slate-50 text-left text-xs text-muted-foreground">
            <tr>
              <th className="p-2.5 font-medium">Book / item title</th>
              <th className="w-32 p-2.5 font-medium">ISBN</th>
              <th className="w-20 p-2.5 font-medium">Qty</th>
              <th className="w-28 p-2.5 font-medium">MRP (₹)</th>
              <th className="w-28 p-2.5 font-medium">Discount %</th>
              <th className="w-32 p-2.5 text-right font-medium">Line total</th>
              <th className="w-12 p-2.5">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {fields.map((field, index) => {
              const lineTotal = calculateInvoiceLineTotalCents(watchedItems[index] ?? field)
              const rowErrors = Array.isArray(itemsError) ? itemsError[index] : undefined
              const path = `items.${index}` as const

              return (
                <tr className="border-t border-slate-100 align-top" key={field.id}>
                  <td className="p-2">
                    <Input
                      {...register(`${path}.book_name`)}
                      aria-label={`Book or item title, row ${index + 1}`}
                      aria-invalid={Boolean(rowErrors?.book_name)}
                      disabled={disabled}
                      maxLength={255}
                    />
                    {rowErrors?.book_name?.message && (
                      <p className="mt-1 text-xs text-destructive" role="alert">
                        {rowErrors.book_name.message}
                      </p>
                    )}
                  </td>
                  <td className="p-2">
                    <Input
                      {...register(`${path}.isbn`)}
                      aria-label={`ISBN, row ${index + 1}`}
                      aria-invalid={Boolean(rowErrors?.isbn)}
                      disabled={disabled}
                      maxLength={32}
                    />
                    {rowErrors?.isbn?.message && (
                      <p className="mt-1 text-xs text-destructive" role="alert">
                        {rowErrors.isbn.message}
                      </p>
                    )}
                  </td>
                  <td className="p-2">
                    <Input
                      {...register(`${path}.quantity`, { valueAsNumber: true })}
                      aria-label={`Quantity, row ${index + 1}`}
                      aria-invalid={Boolean(rowErrors?.quantity)}
                      disabled={disabled}
                      min={1}
                      step={1}
                      type="number"
                    />
                    {rowErrors?.quantity?.message && (
                      <p className="mt-1 text-xs text-destructive" role="alert">
                        {rowErrors.quantity.message}
                      </p>
                    )}
                  </td>
                  <td className="p-2">
                    <Input
                      {...register(`${path}.mrp`)}
                      aria-label={`MRP, row ${index + 1}`}
                      aria-invalid={Boolean(rowErrors?.mrp)}
                      disabled={disabled}
                      min="0"
                      step="0.01"
                      type="number"
                    />
                    {rowErrors?.mrp?.message && (
                      <p className="mt-1 text-xs text-destructive" role="alert">
                        {rowErrors.mrp.message}
                      </p>
                    )}
                  </td>
                  <td className="p-2">
                    <Input
                      {...register(`${path}.discount_percent`)}
                      aria-label={`Discount percentage, row ${index + 1}`}
                      aria-invalid={Boolean(rowErrors?.discount_percent)}
                      disabled={disabled}
                      min="0"
                      max="100"
                      step="0.01"
                      type="number"
                    />
                    {rowErrors?.discount_percent?.message && (
                      <p className="mt-1 text-xs text-destructive" role="alert">
                        {rowErrors.discount_percent.message}
                      </p>
                    )}
                  </td>
                  <td className="p-2 text-right tabular-nums">
                    <div className="flex h-8 items-center justify-end">
                      {lineTotal === null ? "—" : formatCentsAsInr(lineTotal)}
                    </div>
                  </td>
                  <td className="p-2 text-center">
                    <Button
                      aria-label={`Remove line item ${index + 1}`}
                      disabled={disabled}
                      onClick={() => remove(index)}
                      size="icon-sm"
                      type="button"
                      variant="ghost"
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </td>
                </tr>
              )
            })}
            {fields.length === 0 && (
              <tr>
                <td className="p-6 text-center text-sm text-muted-foreground" colSpan={7}>
                  No line items were extracted. Add an item to continue reviewing this invoice.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {typeof listError === "string" && (
        <p className="text-sm text-destructive" role="alert">{listError}</p>
      )}
    </section>
  )
}
