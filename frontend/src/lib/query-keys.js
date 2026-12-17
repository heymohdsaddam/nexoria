export const queryKeys = {
  auth: {
    currentUser: ["auth", "me"],
  },
  repos: {
    list: () => ["repos", "list"],
    detail: (repoId) => ["repos", "detail", repoId],
    status: (repoId) => ["repos", "status", repoId],
  },
};
