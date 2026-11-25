"use client";

import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorToast, apiFetch } from "@/lib/api";
import {
  SellerOrderDetail,
  SellerOrderSummary,
  OrderFulfillmentStatus,
  ShippingDetails,
  updateSellerOrderStatus,
} from "@/lib/api/order";
import { sellerOrderKeys } from "@/lib/api/query-keys";
import { type BaseResponse, PaginatedResponse } from "@/lib/model";

type UpdateSellerOrderStatusInput = {
  orderId: string;
  status: OrderFulfillmentStatus;
  shipping?: ShippingDetails;
};

type MutationContext = {
  previousDetail?: BaseResponse<SellerOrderDetail>;
  previousLists: Array<[QueryKey, PaginatedResponse<SellerOrderSummary> | undefined]>;
};

export function useUpdateSellerOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, status, shipping }: UpdateSellerOrderStatusInput) => {
      const req = updateSellerOrderStatus(orderId, status, shipping);
      return apiFetch(req.endpoint, {
        method: req.method,
        body: req.body,
      });
    },
    onMutate: async ({ orderId, status, shipping }) => {
      await queryClient.cancelQueries({ queryKey: sellerOrderKeys.detail(orderId) });
      await queryClient.cancelQueries({ queryKey: sellerOrderKeys.allLists });

      const previousDetail = queryClient.getQueryData<BaseResponse<SellerOrderDetail>>(
        sellerOrderKeys.detail(orderId),
      );
      const previousLists = queryClient.getQueriesData<
        PaginatedResponse<SellerOrderSummary>
      >({ queryKey: sellerOrderKeys.allLists });

      if (previousDetail?.data) {
        queryClient.setQueryData<BaseResponse<SellerOrderDetail>>(
          sellerOrderKeys.detail(orderId),
          {
            ...previousDetail,
            data: {
              ...previousDetail.data,
              status,
              shipment: nextShipment(previousDetail.data.shipment, status, shipping),
            },
          },
        );
      }

      queryClient.setQueriesData<PaginatedResponse<SellerOrderSummary>>(
        { queryKey: sellerOrderKeys.allLists },
        (current) => {
          if (!current?.data) return current;
          return {
            ...current,
            data: current.data.map((order) =>
              order.id === orderId ? { ...order, status } : order,
            ),
          };
        },
      );

      return { previousDetail, previousLists } satisfies MutationContext;
    },
    onError: (error, { orderId }, context) => {
      apiErrorToast(error, "Could not update the order status");
      if (context?.previousDetail) {
        queryClient.setQueryData(sellerOrderKeys.detail(orderId), context.previousDetail);
      }
      for (const [queryKey, data] of context?.previousLists ?? []) {
        queryClient.setQueryData(queryKey, data);
      }
    },
    onSuccess: () => {
      toast.success("Order status updated");
    },
    // onSettled: () => {
    //   queryClient.invalidateQueries({ queryKey: sellerOrderKeys.all });
    // },
  });
}

function nextShipment(
  current: SellerOrderDetail["shipment"],
  status: OrderFulfillmentStatus,
  shipping?: ShippingDetails,
): SellerOrderDetail["shipment"] {
  const now = new Date().toISOString();
  const base = current ?? { fulfilled_by: "SELLER" as const };
  if (status === "SHIPPED" && shipping) {
    return {
      ...base,
      carrier: shipping.carrier,
      tracking_reference: shipping.tracking_reference ?? null,
      shipped_at: now,
    };
  }
  if (status === "DELIVERED") {
    return { ...base, delivered_at: now, delivered_confirmed_by: "SELLER" };
  }
  return current;
}
