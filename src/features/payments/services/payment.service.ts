import { api } from "@/lib/axios"
import type {
  Payment,
  PaymentCreatePayload,
  PaymentListParams,
} from "@/features/payments/types/payment.types"

export async function getPayments(params: PaymentListParams = {}) {
  const { data } = await api.get<Payment[]>("/payments", { params })
  return data
}

export async function createPayment(payload: PaymentCreatePayload) {
  const { data } = await api.post<Payment>("/payments", payload)
  return data
}
