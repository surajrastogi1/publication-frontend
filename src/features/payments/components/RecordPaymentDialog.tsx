import { useState } from "react"
import axios from "axios"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, useWatch } from "react-hook-form"
import { AlertTriangle, LoaderCircle } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/select"
import { useDistributor, useDistributors } from "@/features/distributors/hooks/useDistributors"
import type { LedgerPartyType } from "@/features/ledgers/types/ledger.types"
import { usePublication, usePublications } from "@/features/publications/hooks/usePublications"
import {
  paymentMethods,
  paymentSchema,
  toPaymentCreatePayload,
  type PaymentFormValues,
} from "@/features/payments/schemas/payment.schema"
import { useCreatePayment } from "@/features/payments/hooks/usePayments"

const NO_VALUE = "__none__"

interface RecordPaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  distributorId?: string
  publicationId?: string
  partyType?: LedgerPartyType
  suggestedAmount?: string | number
}

function localToday() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
}

function isPaymentField(value: unknown): value is keyof PaymentFormValues {
  return value === "party_type"
    || value === "party_id"
    || value === "amount"
    || value === "payment_date"
    || value === "payment_method"
    || value === "reference_number"
    || value === "notes"
}

function isValidationIssue(value: unknown): value is { loc: unknown[]; msg: string } {
  return typeof value === "object"
    && value !== null
    && "loc" in value
    && Array.isArray(value.loc)
    && "msg" in value
    && typeof value.msg === "string"
}

export function RecordPaymentDialog({
  open,
  onOpenChange,
  distributorId,
  publicationId,
  partyType,
  suggestedAmount,
}: RecordPaymentDialogProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const createPayment = useCreatePayment()
  const distributorsQuery = useDistributors()
  const publicationsQuery = usePublications()
  const selectedType: LedgerPartyType = distributorId
    ? "distributor"
    : publicationId
      ? "publication"
      : partyType ?? "distributor"
  const fixedPartyId = distributorId ?? publicationId
  const distributorQuery = useDistributor(distributorId ?? "")
  const publicationQuery = usePublication(publicationId ?? "")
  const distributors = distributorsQuery.data?.pages.flatMap((page) => page)
    .filter((item) => item.is_active) ?? []
  const publications = publicationsQuery.data?.pages.flatMap((page) => page)
    .filter((item) => item.is_active) ?? []
  const {
    control,
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      party_type: selectedType,
      party_id: fixedPartyId ?? "",
      amount: suggestedAmount === undefined ? "" : String(suggestedAmount),
      payment_date: localToday(),
      payment_method: "",
      reference_number: "",
      notes: "",
    },
  })
  const actualPartyType = useWatch({ control, name: "party_type" })

  const onSubmit = (values: PaymentFormValues) => {
    setFormError(null)
    createPayment.mutate(toPaymentCreatePayload(values), {
      onSuccess: () => onOpenChange(false),
      onError: (error: unknown) => {
        if (
          axios.isAxiosError(error)
          && typeof error.response?.data === "object"
          && error.response.data !== null
          && "detail" in error.response.data
          && Array.isArray(error.response.data.detail)
        ) {
          let hasFieldError = false
          for (const issue of error.response.data.detail) {
            if (!isValidationIssue(issue)) continue
            const field = issue.loc.at(-1)
            if (isPaymentField(field)) {
              setError(field, { type: "server", message: issue.msg })
              hasFieldError = true
            }
          }
          if (hasFieldError) return
        }
        setFormError("Unable to record this payment. The form values have been kept so you can retry.")
      },
    })
  }

  const partyName = fixedPartyId
    ? selectedType === "distributor"
      ? distributorQuery.data?.name ?? fixedPartyId
      : publicationQuery.data?.name ?? fixedPartyId
    : ""
  const partyOptions = actualPartyType === "distributor" ? distributors : publications
  const selectedPartyMissingFromList = Boolean(
    fixedPartyId && !partyOptions.some((party) => party.id === fixedPartyId)
  )

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (!createPayment.isPending) onOpenChange(nextOpen)
    }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Record payment</DialogTitle>
          <DialogDescription>
            Record a payment from or to a publication or distributor.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>
            The backend records this against the party ledger only. It cannot link the payment to a specific invoice or update invoice payment status.
          </p>
        </div>

        <form className="space-y-4" noValidate onSubmit={handleSubmit(onSubmit)}>
          {fixedPartyId ? (
            <>
              <input {...register("party_type")} type="hidden" />
              <input {...register("party_id")} type="hidden" />
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Party</label>
                <div className="flex min-h-9 items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm">
                  <span>{partyName}</span>
                  <span className="text-muted-foreground capitalize">{selectedType}</span>
                </div>
                {errors.party_type?.message && (
                  <p className="text-sm text-destructive" role="alert">{errors.party_type.message}</p>
                )}
              </div>
            </>
          ) : (
            <Controller
              control={control}
              name="party_type"
              render={({ field }) => (
                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor="payment-party-type">Party type</label>
                  <Select
                    onValueChange={(value) => {
                      const nextType: LedgerPartyType = value === "publication" ? "publication" : "distributor"
                      field.onChange(nextType)
                      setValue("party_id", "")
                    }}
                    value={field.value}
                  >
                    <SelectTrigger aria-invalid={Boolean(errors.party_type)} className="w-full" id="payment-party-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="distributor">Distributor</SelectItem>
                      <SelectItem value="publication">Publication</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.party_type?.message && (
                    <p className="text-sm text-destructive" role="alert">{errors.party_type.message}</p>
                  )}
                </div>
              )}
            />
          )}

          {!fixedPartyId && (
            <Controller
              control={control}
              name="party_id"
              render={({ field }) => (
                <div className="space-y-1.5">
                  <label className="text-sm font-medium" htmlFor="payment-party">Party</label>
                  <Select
                    onValueChange={(value) => field.onChange(value === NO_VALUE ? "" : value ?? "")}
                    value={field.value || NO_VALUE}
                  >
                    <SelectTrigger aria-invalid={Boolean(errors.party_id)} className="w-full" id="payment-party">
                      <SelectValue placeholder={`Select a ${actualPartyType}`} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_VALUE}>Select a party</SelectItem>
                      {partyOptions.map((party) => (
                        <SelectItem key={party.id} value={party.id}>{party.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.party_id?.message && (
                    <p className="text-sm text-destructive" role="alert">{errors.party_id.message}</p>
                  )}
                  {actualPartyType === "distributor" && distributorsQuery.hasNextPage && (
                    <Button
                      disabled={distributorsQuery.isFetchingNextPage}
                      onClick={() => void distributorsQuery.fetchNextPage()}
                      size="sm"
                      type="button"
                      variant="outline"
                    >
                      {distributorsQuery.isFetchingNextPage ? "Loading..." : "Load more distributors"}
                    </Button>
                  )}
                  {actualPartyType === "publication" && publicationsQuery.hasNextPage && (
                    <Button
                      disabled={publicationsQuery.isFetchingNextPage}
                      onClick={() => void publicationsQuery.fetchNextPage()}
                      size="sm"
                      type="button"
                      variant="outline"
                    >
                      {publicationsQuery.isFetchingNextPage ? "Loading..." : "Load more publications"}
                    </Button>
                  )}
                  {actualPartyType === "distributor" && distributorsQuery.isError && (
                    <p className="text-sm text-destructive" role="alert">Distributors could not be loaded.</p>
                  )}
                  {actualPartyType === "publication" && publicationsQuery.isError && (
                    <p className="text-sm text-destructive" role="alert">Publications could not be loaded.</p>
                  )}
                </div>
              )}
            />
          )}
          {fixedPartyId && selectedPartyMissingFromList && (
            <p className="text-xs text-muted-foreground">
              Party details: {partyName}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="payment-amount">Amount (₹)</label>
              <Input
                {...register("amount")}
                aria-invalid={Boolean(errors.amount)}
                autoFocus={!fixedPartyId}
                id="payment-amount"
                min="0.01"
                step="0.01"
                type="number"
              />
              {errors.amount?.message && (
                <p className="text-sm text-destructive" role="alert">{errors.amount.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" htmlFor="payment-date">Payment date</label>
              <Input
                {...register("payment_date")}
                aria-invalid={Boolean(errors.payment_date)}
                id="payment-date"
                type="date"
              />
              {errors.payment_date?.message && (
                <p className="text-sm text-destructive" role="alert">{errors.payment_date.message}</p>
              )}
            </div>
          </div>

          <Controller
            control={control}
            name="payment_method"
            render={({ field }) => (
              <div className="space-y-1.5">
                <label className="text-sm font-medium" htmlFor="payment-method">Payment method (optional)</label>
                <Select
                  onValueChange={(value) => field.onChange(value === NO_VALUE ? "" : value ?? "")}
                  value={field.value || NO_VALUE}
                >
                  <SelectTrigger className="w-full" id="payment-method">
                    <SelectValue placeholder="Select a method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_VALUE}>Unspecified</SelectItem>
                    {paymentMethods.map((method) => (
                      <SelectItem key={method} value={method}>{method.replaceAll("_", " ").toUpperCase()}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          />

          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="payment-reference">Reference number (optional)</label>
            <Input
              {...register("reference_number")}
              aria-invalid={Boolean(errors.reference_number)}
              id="payment-reference"
              maxLength={100}
            />
            {errors.reference_number?.message && (
              <p className="text-sm text-destructive" role="alert">{errors.reference_number.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="payment-notes">Notes (optional)</label>
            <textarea
              {...register("notes")}
              className="min-h-20 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              id="payment-notes"
            />
          </div>

          {formError && <p className="text-sm text-destructive" role="alert">{formError}</p>}

          <DialogFooter>
            <Button
              disabled={createPayment.isPending}
              onClick={() => onOpenChange(false)}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
            <Button disabled={createPayment.isPending} type="submit">
              {createPayment.isPending && <LoaderCircle aria-hidden="true" className="animate-spin" />}
              {createPayment.isPending ? "Recording..." : "Record payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
