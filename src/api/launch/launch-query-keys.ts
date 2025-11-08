// https://tkdodo.eu/blog/effective-react-query-keys#use-query-key-factories

export const API_URL = "https://api.spacexdata.com/v5";
export const launchQueryKeys = {
  all: ["launches"],
  details: () => [...launchQueryKeys.all, "detail"],
  detail: (id: number) => [...launchQueryKeys.details(), id],
  pagination: (page: number) => [...launchQueryKeys.all, "pagination", page],
  infinite: () => [...launchQueryKeys.all, "infinite"],
};
