import { QueryClient } from '@tanstack/react-query'

/** Cliente único de TanStack Query: lo usa el provider y la limpieza de sesión. */
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
            staleTime: 15000,
        },
    },
})

export default queryClient
