// hooks/useAuthFetch.js
import { useAuth } from "../context/AuthContext";
const authFetch = useAuthFetch();

const { data, isLoading } = useQuery({
  queryKey: ["secureData"],
  queryFn: () => authFetch("/api/secure"),
});

const useAuthFetch = () => {
  const { user, refreshToken } = useAuth();

  return async (url) => {
    let res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${user?.token}`,
      },
    });
    if (res.status === 401) {
      await refreshToken();
      res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
    }
    if (!res.ok) throw new Error("Fetch failed");
    return res.json();
  };
};

export default function useAuthFetch() {
  const { user, refreshToken } = useAuth();

  const authFetch = async (url, options = {}) => {
    let res = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${user?.token}`,
      },
    });

    // Optional: Auto refresh token on 401
    if (res.status === 401 && refreshToken) {
      await refreshToken();
      res = await fetch(url, {
        ...options,
        headers: {
          ...(options.headers || {}),
          Authorization: `Bearer ${user?.token}`,
        },
      });
    }

    return res;
  };

  return authFetch;
}
