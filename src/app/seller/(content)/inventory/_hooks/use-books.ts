"use client";

import { useMemo, useState } from "react";
import { workKeys, storeInventoryKeys } from "@/lib/api/query-keys";
import { useStoreId } from "@/lib/auth/context";
import usePagination from "@/lib/pagination/usePagination";
import {
  readStoreInventory,
  readWorks,
  type CatalogWork,
  type StoreInventory,
  type StoreListingStatusFilter,
} from "@/app/seller/lib/api/inventory";

function searchOrUndefined(s: string): string | undefined {
  const t = s.trim();
  return t === "" ? undefined : t;
}

export interface UseGlobalBooksReturn {
  books: CatalogWork[];
  isLoading: boolean;
  pagination: { pageIndex: number; pageSize: number };
  setPagination: React.Dispatch<
    React.SetStateAction<{ pageIndex: number; pageSize: number }>
  >;
  totalPages: number;
  searchApplied: string;
  setSearchApplied: (value: string) => void;
}

export function useGlobalBooks(): UseGlobalBooksReturn {
  const [searchApplied, setSearchApplied] = useState("");

  const params = useMemo(
    () => ({ search: searchOrUndefined(searchApplied) }),
    [searchApplied],
  );

  const {
    data: books,
    isLoading,
    pagination,
    setPagination,
    totalPages,
  } = usePagination<CatalogWork>({
    queryKey: [...workKeys.catalog, "seller"],
    getUrl: ({ page, size, search: q }) =>
      readWorks({
        page,
        size,
        search: typeof q === "string" && q ? q : undefined,
      }),
    initialPageSize: 10,
    params,
  });

  return {
    books,
    isLoading,
    pagination,
    setPagination,
    totalPages,
    searchApplied,
    setSearchApplied,
  };
}

export interface UseStoreInventoryReturn {
  inventory: StoreInventory[];
  isLoading: boolean;
  pagination: { pageIndex: number; pageSize: number };
  setPagination: React.Dispatch<
    React.SetStateAction<{ pageIndex: number; pageSize: number }>
  >;
  totalPages: number;
  status: StoreListingStatusFilter | undefined;
  setStatus: (status: StoreListingStatusFilter | undefined) => void;
}

export function useStoreInventory(): UseStoreInventoryReturn {
  const storeId = useStoreId();
  const [status, setStatus] = useState<StoreListingStatusFilter | undefined>();
  const params = useMemo(() => ({ status }), [status]);

  const {
    data: inventory,
    isLoading,
    pagination,
    setPagination,
    totalPages,
  } = usePagination<StoreInventory>({
    queryKey: [...storeInventoryKeys.all, storeId ?? ""],
    getUrl: ({ page, size }) => {
      if (!storeId) return "";
      return readStoreInventory({ page, size, status });
    },
    initialPageSize: 10,
    params,
    enabled: Boolean(storeId),
  });

  return {
    inventory,
    isLoading,
    pagination,
    setPagination,
    totalPages,
    status,
    setStatus: (next) => {
      setStatus(next);
      setPagination((current) => ({ ...current, pageIndex: 0 }));
    },
  };
}
