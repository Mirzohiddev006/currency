import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { Badge } from './ui/Badge';

/** Status chip for scrape logs. PARTIAL is shown as a warning, not as a failure. */
export default function ScrapeStatusBadge({ status }: { status: string }) {
  if (status === 'SUCCESS') {
    return (
      <Badge tone="success" icon={CheckCircle}>
        Muvaffaqiyat
      </Badge>
    );
  }
  if (status === 'PARTIAL') {
    return (
      <Badge tone="warning" icon={AlertCircle}>
        Qisman
      </Badge>
    );
  }
  return (
    <Badge tone="danger" icon={XCircle}>
      Xatolik
    </Badge>
  );
}
