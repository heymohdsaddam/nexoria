import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

export function useDeleteChatSession(repositoryId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId) => api.deleteSession(sessionId),
    onMutate: async (sessionId) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.chat.messages(sessionId),
      });
    },
    onSuccess: (_result, sessionId) => {
      queryClient.setQueryData(
        queryKeys.chat.sessions(repositoryId),
        (current) =>
          Array.isArray(current)
            ? current.filter((session) => session.id !== sessionId)
            : current,
      );
      queryClient.removeQueries({
        queryKey: queryKeys.chat.messages(sessionId),
        exact: true,
      });
      toast.add({
        title: "Conversation deleted successfully.",
        type: "success",
      });
    },
    onError: (error) => {
      toast.add({
        title: "Unable to delete conversation. Please try again.",
        description: error instanceof Error ? error.message : undefined,
        type: "error",
      });
    },
  });
}
