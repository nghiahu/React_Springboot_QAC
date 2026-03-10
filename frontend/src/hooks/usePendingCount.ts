import { useEffect, useState, useCallback, useRef } from "react";
import { countArticlesPending } from "../apis/articles.api";

export const usePendingCount = (pollInterval = 30000) => {
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  const fetchCount = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await countArticlesPending();
      if (!mounted.current) return;
      // backend should return a number in data
      setCount(typeof data === "number" ? data : Number(data) || 0);
    } catch (err) {
      console.error("Failed to fetch pending count", err);
      if (!mounted.current) return;
      setError("Không thể lấy số lượng bài pending");
    } finally {
      if (!mounted.current) return;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    fetchCount();
    const id = setInterval(fetchCount, pollInterval);
    return () => {
      mounted.current = false;
      clearInterval(id);
    };
  }, [fetchCount, pollInterval]);

  return { count, loading, error, refetch: fetchCount } as const;
};

export default usePendingCount;
