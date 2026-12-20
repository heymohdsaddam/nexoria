import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { updateRepositoryCache } from "@/hooks/use-repo";
import { queryKeys } from "@/lib/query-keys";

describe("updateRepositoryCache", () => {
  it("updates the list and detail so reset status and filters refresh immediately", () => {
    const queryClient = new QueryClient();
    const failedRepo = {
      id: "repo-1",
      indexStatus: "FAILED",
      chunkCount: 6,
      errorMessage: "Embedding failed",
    };
    const resetRepo = {
      ...failedRepo,
      indexStatus: "PENDING",
      chunkCount: 0,
      filesTotal: 0,
      filesProcessed: 0,
      indexedAt: null,
      errorMessage: null,
    };

    queryClient.setQueryData(queryKeys.repos.list(), [failedRepo]);

    updateRepositoryCache(queryClient, resetRepo);

    expect(queryClient.getQueryData(queryKeys.repos.detail(resetRepo.id))).toEqual(
      resetRepo,
    );
    expect(queryClient.getQueryData(queryKeys.repos.list())).toEqual([resetRepo]);
    queryClient.clear();
  });
});
