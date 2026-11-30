import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

import { ACTIVITY_LABEL, type ActivityEntry } from "@/lib/activity";
import { adminListActivity } from "@/lib/portal.functions";
import { ROLE_LABEL } from "@/lib/roles";

function formatWaktu(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Log aktivitas satu proyek (FR-W8). Internal: tidak ditampilkan di /pantau. */
export function ActivityLog({ projectId }: { projectId: string }) {
  const [items, setItems] = useState<ActivityEntry[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminListActivity({ data: { projectId } })
      .then(setItems)
      .catch(() => setError("Gagal memuat log aktivitas."));
  }, [projectId]);

  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!items)
    return (
      <p className="flex items-center gap-2 text-sm text-abu">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Memuat…
      </p>
    );
  if (items.length === 0) return <p className="text-sm text-abu">Belum ada aktivitas tercatat.</p>;

  return (
    <ol className="divide-y divide-batu text-sm" aria-label="Log aktivitas proyek">
      {items.map((e) => (
        <li key={e.id} className="grid gap-1 py-3 sm:grid-cols-[11rem_9rem_1fr] sm:gap-4">
          <span className="tabular font-mono text-xs text-abu sm:pt-0.5">
            {formatWaktu(e.createdAt)}
          </span>
          <span className="text-arang">
            {e.actorNama}
            <span className="block text-xs text-abu">
              {e.actorRole === "klien" ? "Klien" : (ROLE_LABEL[e.actorRole] ?? e.actorRole)}
            </span>
          </span>
          <span className="text-beton">
            <span className="mr-2 rounded-full bg-pasir px-2 py-0.5 text-xs text-arang">
              {ACTIVITY_LABEL[e.aksi] ?? e.aksi}
            </span>
            {e.ringkasan}
          </span>
        </li>
      ))}
    </ol>
  );
}
