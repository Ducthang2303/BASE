export interface ServiceInfo {
  service: string;
  schema: string;
  serverTimeUtc: string;
}

export function ServiceInfoCard({ info }: { info: ServiceInfo }) {
  return (
    <dl className="grid grid-cols-[10rem_1fr] gap-y-1 rounded border bg-white p-4 text-sm">
      <dt className="text-slate-500">Service</dt>
      <dd className="font-mono">{info.service}</dd>
      <dt className="text-slate-500">Schema Oracle</dt>
      <dd className="font-mono">{info.schema}</dd>
      <dt className="text-slate-500">Giờ máy chủ</dt>
      <dd>{new Date(info.serverTimeUtc).toLocaleString('vi-VN')}</dd>
    </dl>
  );
}
