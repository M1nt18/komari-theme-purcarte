export interface NativePingStats {
  start: string;
  end: string;
  stats: { task_id: string; total: number; loss: number }[];
}

export function pingAvailability(report: NativePingStats, taskId: number, intervalSec: number) {
  const duration = Date.parse(report.end) - Date.parse(report.start);
  const expected = intervalSec > 0 && duration > 0 ? Math.ceil(duration / (intervalSec * 1000)) : null;
  const task = report.stats.find(stat => stat.task_id === String(taskId));
  const total = task?.total ?? 0;
  return {
    loss: task && total > 0 && Number.isFinite(task.loss) ? task.loss : null,
    missing: expected === null ? null : Math.max(0, 1 - total / expected) * 100,
  };
}
