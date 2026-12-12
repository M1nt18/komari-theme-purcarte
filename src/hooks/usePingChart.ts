import { useState, useEffect, useRef } from "react";
import { useNodeData } from "@/contexts/NodeDataContext";
import type { PingHistoryResponse, NodeData } from "@/types/node";
import { createHistoryCache } from "@/utils/historyCache";
import { apiService } from "@/services/api";

const refreshMs = 120_000;
type History = PingHistoryResponse & { unassigned?: boolean };
const historyCache = createHistoryCache<History>(4, 64, refreshMs);
const assignmentCache = createHistoryCache<Set<string> | null>(1, 1, refreshMs);

async function assignedClients() {
  const response = await apiService.get<{ clients: string[] }[]>("/api/task/ping");
  const tasks = response.data;
  if (response.status !== "success" || !Array.isArray(tasks) ||
      !tasks.every(task => Array.isArray(task.clients))) return null;
  return new Set(tasks.flatMap(task => task.clients));
}

export const usePingChart = (
  node: NodeData | null, hours: number, enabled = true, refreshNearby = false,
) => {
  const { getPingHistory } = useNodeData();
  const [pingHistory, setPingHistory] = useState<History | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const latestLoad = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!enabled || !node?.uuid) {
      setPingHistory(null);
      setLoading(false);
      return;
    }

    const cacheKey = `${node.uuid}-${hours}`;

    const cached = historyCache.peek(cacheKey);
    let active = true;
    let pending = false;
    setPingHistory(cached ?? null);
    setLoading(cached === undefined);
    setError(null);

    const fetchHistory = async () => {
      if (!active || pending || document.hidden) return;
      pending = true;
      try {
        const data = await historyCache.load(cacheKey, async () => {
          const history = await getPingHistory(node.uuid, hours);
          if (!history || !Array.isArray(history.records)) throw new Error("获取失败");
          if (history.records.length || history.tasks?.length) return history;
          const clients = await assignmentCache.load("ping", assignedClients);
          return { ...history, unassigned: clients !== null && !clients.has(node.uuid) };
        });
        if (active && data) {
          setPingHistory(data);
          setError(null);
        }
      } catch {
        if (active) {
          setPingHistory(null);
          setError("获取失败");
        }
      } finally {
        pending = false;
        if (active) setLoading(false);
      }
    };

    latestLoad.current = () => void fetchHistory();
    const resumeInitialLoad = () => {
      if (document.hidden) return;
      document.removeEventListener("visibilitychange", resumeInitialLoad);
      void fetchHistory();
    };
    if (cached === undefined) {
      if (document.hidden) document.addEventListener("visibilitychange", resumeInitialLoad);
      else void fetchHistory();
    }
    return () => {
      active = false;
      latestLoad.current = null;
      document.removeEventListener("visibilitychange", resumeInitialLoad);
    };
  }, [node?.uuid, hours, getPingHistory, enabled]);

  useEffect(() => {
    if (!enabled || !refreshNearby) return;
    const refresh = () => latestLoad.current?.();
    refresh();
    // Check often enough to refresh shortly after the shared cache expires,
    // even when a queued request finished after the previous interval began.
    const timer = setInterval(refresh, refreshMs / 2);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [enabled, refreshNearby, node?.uuid, hours]);

  return {
    loading,
    error,
    pingHistory,
  };
};
