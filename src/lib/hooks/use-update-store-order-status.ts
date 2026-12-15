"use client";

import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { apiErrorToast, apiFetch } from "@/lib/api";
import {
  StoreOrderDetail,
  StoreOrderSummary,
  OrderFulfillmentStatus,
  ShippingDetails,
  updateStoreOrderStatus,
} from "@/lib/api/order";
import { storeOrderKeys } from "@/lib/api/query-keys";
import { type BaseResponse, PaginatedResponse } from "@/lib/model";

type UpdateStoreOrderStatusInput = {
  orderId: string;
  status: OrderFulfillmentStatus;
  shipping?: ShippingDetails;
};

type MutationContext = {
  previousDetail?: BaseResponse<StoreOrderDetail>;
  previousLists: Array<[QueryKey, PaginatedResponse<StoreOrderSummary> | undefined]>;
};

export function useUpdateStoreOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, status, shipping }: UpdateStoreOrderStatusInput) => {
      const req = updateStoreOrderStatus(orderId, status, shipping);
      return apiFetch(req.endpoint, {
        method: req.method,
        body: req.body,
      });
    },
    onMutate: async ({ orderId, status, shipping }) => {
      await queryClient.cancelQueries({ queryKey: storeOrderKeys.detail(orderId) });
      await queryClient.cancelQueries({ queryKey: storeOrderKeys.allLists });

      const previousDetail = queryClient.getQueryData<BaseResponse<StoreOrderDetail>>(
        storeOrderKeys.detail(orderId),
      );
      const previousLists = queryClient.getQueriesData<
        PaginatedResponse<StoreOrderSummary>
      >({ queryKey: storeOrderKeys.allLists });

      if (previousDetail?.data) {
        queryClient.setQueryData<BaseResponse<StoreOrderDetail>>(
          storeOrderKeys.detail(orderId),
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

      queryClient.setQueriesData<PaginatedResponse<StoreOrderSummary>>(
        { queryKey: storeOrderKeys.allLists },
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
        queryClient.setQueryData(storeOrderKeys.detail(orderId), context.previousDetail);
      }
      for (const [queryKey, data] of context?.previousLists ?? []) {
        queryClient.setQueryData(queryKey, data);
      }
    },
    onSuccess: () => {
      toast.success("Order status updated");
    },
    // onSettled: () => {
    //   queryClient.invalidateQueries({ queryKey: storeOrderKeys.all });
    // },
  });
}

function nextShipment(
  current: StoreOrderDetail["shipment"],
  status: OrderFulfillmentStatus,
  shipping?: ShippingDetails,
): StoreOrderDetail["shipment"] {
  const now = new Date().toISOString();
  const base = current ?? { fulfilledBy: "SELLER" as const };
  if (status === "SHIPPED" && shipping) {
    return {
      ...base,
      carrier: shipping.carrier,
      trackingReference: shipping.trackingReference ?? null,
      shippedAt: now,
    };
  }
  if (status === "DELIVERED") {
    return { ...base, deliveredAt: now, deliveredConfirmedBy: "SELLER" };
  }
  return current;
}
