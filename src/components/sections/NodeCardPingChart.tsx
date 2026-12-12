import type { NodeData } from "@/types/node";
import { useAppConfig } from "@/config";
import { useLocale } from "@/config/hooks";
import { usePingChart } from "@/hooks/usePingChart";
import { useNearViewport } from "@/hooks/useNearViewport";
import { pingBarStrip } from "./ping-bar-strip";
import { cardPingData } from "./card-ping-data";
import { ActivityIcon } from "lucide-react";
import { memo, useId, useMemo } from "react";
import { useLocation } from "react-router-dom";
import "./ping-curves.css";
import { allCarriers, curveTasks, nodeTaskName, selectCardPingTasks } from "@/config/node-tasks";

interface NodeCardPingChartProps {
  node: NodeData;
  compact?: boolean;
}

const LOSS_COLOR = "#ef4444";
const OK_COLOR = "#22c55e";
const LIGHT_GREEN_COLOR = "#b5e864";
const YELLOW_COLOR = "#facc15";
export const NodeCardPingChart = memo(function NodeCardPingChart({
  node,
  compact = false,
}: NodeCardPingChartProps) {
  const {
    enableCardPingChart,
    cardPingChartTaskName,
    cardPingChartNodeTasks,
    cardPingChartFallbackTaskId,
    cardPingChartHours,
    cardPingChartMaxBars,
  } = useAppConfig();
  const { t } = useLocale();
  const { pathname } = useLocation();
  const selectedTaskName = useMemo(() =>
    nodeTaskName(cardPingChartNodeTasks, node.uuid, cardPingChartTaskName, compact ? "" : "电信"),
    [cardPingChartNodeTasks, node.uuid, cardPingChartTaskName, compact]);
  const { ref, hasApproached, isNear } = useNearViewport(enableCardPingChart);
  const { loading: loadingHistory, pingHistory, error } = usePingChart(
    node, cardPingChartHours, enableCardPingChart && hasApproached, isNear && pathname === "/"
  );
  const windowEnd = useMemo(() => pingHistory ? Date.now() : 0, [pingHistory]);
  const loading = !hasApproached || loadingHistory;

  const selectedData = useMemo(() => {
    if (!compact || !enableCardPingChart || !pingHistory) return null;
    const tasks = selectCardPingTasks(pingHistory.tasks ?? [], selectedTaskName === allCarriers ? "" : selectedTaskName, cardPingChartFallbackTaskId);
    return tasks.length ? {
      ...cardPingData(pingHistory.records ?? [], tasks, cardPingChartMaxBars, cardPingChartHours, windowEnd),
      targets: tasks.map(task => task.name).join("、"),
      averaged: tasks.length > 1,
    } : null;
  }, [compact, enableCardPingChart, selectedTaskName, pingHistory,
    cardPingChartMaxBars, cardPingChartFallbackTaskId, cardPingChartHours, windowEnd]);

  const curves = useMemo(() => {
    if (compact || !pingHistory || pingHistory.unassigned) return [];
    return curveTasks(pingHistory.tasks ?? [], selectedTaskName).map(({ task, label, target }) => ({
      label, target,
      data: task ? cardPingData(pingHistory.records, [task], cardPingChartMaxBars,
        cardPingChartHours, windowEnd, "curve") : null,
    }));
  }, [compact, pingHistory, selectedTaskName, cardPingChartMaxBars, cardPingChartHours, windowEnd]);

  if (!enableCardPingChart) return null;
  const emptyLabel = pingHistory?.unassigned ? "未配置" : "暂无数据";
  const noSamples = !selectedData?.bars.some(value => value !== null);
  const status = loading ? "..." : error || (noSamples ? emptyLabel : "超时");
  const latency = selectedData?.stats.latestValue;
  const lossLabel = noSamples || !selectedData ? "—" : selectedData.stats.loss.toFixed(1) + "%";
  const routeTitle = selectedData
    ? `${node.name} → ${selectedData.targets}${selectedData.averaged ? "（多任务平均）" : ""}`
    : undefined;

  if (compact) {
    return (
      <div ref={ref} className="flex min-w-0 flex-1 items-center gap-1">
        <ActivityIcon className="size-4 flex-shrink-0 text-(--accent-11)" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <span className="truncate" title={routeTitle}>
              {latency == null ? status : Math.round(latency) + "ms"}
            </span>
            <span
              className={
                "text-[10px] " +
                (selectedData?.stats.loss
                  ? "text-red-500"
                  : "text-secondary-foreground")
              }
              title={t("chart.packetLoss")}>
              {lossLabel}
            </span>
          </div>
          <LatencyBars values={selectedData?.bars ?? []} title={routeTitle} />
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className="ping-curves">
      {curves.length === 0 && <span className="text-secondary-foreground">延迟 · {status}</span>}
      {curves.map(({ label, target, data }) => {
        const sampled = data?.bars.some(value => value !== null);
        const delay = data?.stats.latestValue;
        const loss = data?.stats.loss ?? 0;
        const title = `${node.name} → ${target} · 最近 ${cardPingChartHours} 小时`;
        return (
          <div className="ping-line" key={target} title={title}>
            <span className="ping-target"><i className={delay == null ? "unavailable" : ""} />{label}</span>
            <strong>{delay != null ? Math.round(delay) + " ms" : sampled ? "超时" : "—"}</strong>
            {data && delay != null ? <Sparkline values={data.bars} /> :
              <span className="ping-empty">{!data ? "未配置" : sampled ? "全部超时" : "暂无数据"}</span>}
            <span className="ping-loss">丢包 <b className={loss > 0 ? "lost" : ""}>{sampled ? loss.toFixed(1) + "%" : "—"}</b></span>
          </div>
        );
      })}
    </div>
  );
}, (previous, next) => previous.node.uuid === next.node.uuid && previous.node.name === next.node.name
  && previous.compact === next.compact);

function getLatencyColor(value: number): string {
  if (value < 0) return LOSS_COLOR;
  if (value < 50) return OK_COLOR;
  if (value <= 170) return LIGHT_GREEN_COLOR;
  return YELLOW_COLOR;
}

function LatencyBars({ values, title }: { values: (number | null)[]; title?: string }) {
  if (!values.length) {
    return <div className="h-2 min-w-0 flex-1" />;
  }

  const colors = values.map(value => value === null ? "#94a3b866" : value < 0 ? LOSS_COLOR
    : getLatencyColor(value) + "f2");
  const missing = values.includes(null) ? "灰色表示该时段没有采样" : undefined;
  const hint = [title, missing].filter(Boolean).join("\n");
  return <div aria-hidden="true" title={hint || undefined} className="h-9 preview-ping-chart-up min-w-0 flex-1"
    style={{ backgroundImage: pingBarStrip(colors, colors.length), backgroundSize: "100% 48%",
      backgroundRepeat: "no-repeat", backgroundPosition: "bottom" }} />;
}

function Sparkline({ values }: { values: (number | null)[] }) {
  const gradient = useId();
  const valid = values.filter((v): v is number => v !== null && v >= 0);
  const low = Math.min(...valid);
  const high = Math.max(...valid);
  const center = (low + high) / 2;
  const scale = 14 / Math.max(2, high - low);
  const step = 160 / (values.length - 1);
  let line = "", area = "", previousY: number | null = null;
  let segment = "";
  for (let i = 0; i < values.length; i++) {
    const value = values[i];
    if (value === null || value < 0) {
      previousY = null;
      continue;
    }
    const x = i * step;
    const y = 10 - (value - center) * scale;
    if (previousY === null) {
      segment = `M${x},20 L${x},${y}`;
      line += `M${x},${y}h0`;
    } else {
      const mid = x - step / 2;
      const curve = `C${mid},${previousY} ${mid},${y} ${x},${y}`;
      line += curve;
      segment += curve;
    }
    const next = values[i + 1];
    if (next == null || next < 0) area += segment + `L${x},20Z`;
    previousY = y;
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 160 20" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".28" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradient})`} />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
