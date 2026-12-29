import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ApiError } from "@/lib/api";
import { serverApiFetch } from "@/lib/api/server";
import { getAuthTokenFromRequest } from "@/lib/auth/server-cookie";
import type { BaseResponse } from "@/lib/model";
import {
  type OrderDetail,
  type OrderDispute,
  readOrderById,
  readOrderDisputes,
} from "@customer/api";
import { OrderView } from "./order-view";

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false },
};

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = await getAuthTokenFromRequest();
  if (!token) {
    redirect(`/login?redirect=${encodeURIComponent(`/orders/${id}`)}`);
  }

  let order: OrderDetail;
  let disputes: OrderDispute[] = [];
  try {
    const [orderRes, disputesRes] = await Promise.all([
      serverApiFetch<BaseResponse<OrderDetail>>(readOrderById(id)),
      serverApiFetch<BaseResponse<OrderDispute[]>>(readOrderDisputes(id)),
    ]);
    if (!orderRes.data) notFound();
    order = orderRes.data;
    disputes = disputesRes.data ?? [];
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 401)) {
      notFound();
    }
    throw err;
  }

  return <OrderView order={order} disputes={disputes} />;
}
