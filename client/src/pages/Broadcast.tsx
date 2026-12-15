import { useEffect, useId, useRef, useState } from 'react';
import { FileText, Image as ImageIcon, Send, Upload, X } from 'lucide-react';
import { api } from '../lib/api';
import { errorMessage } from '../lib/format';
import { cn } from '../lib/cn';
import PageHeader, { Page } from '../components/layout/PageHeader';
import { Alert, Button, Card, CardHeader, ConfirmDialog, IconButton, Input, Textarea } from '../components/ui';

interface BroadcastResult {
  total: number;
  sent: number;
  failed: number;
}

interface PickedFile {
  name: string;
  type: string;
  size: number;
  base64: string;
  dataUrl: string;
}

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15MB
const MAX_TEXT = 4000;

function humanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function BroadcastPage() {
  const [text, setText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [file, setFile] = useState<PickedFile | null>(null);
  const [sending, setSending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [result, setResult] = useState<BroadcastResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [urlPreviewFailed, setUrlPreviewFailed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileLabelId = useId();
  const fileHintId = useId();

  const isImageFile = file?.type.startsWith('image/') ?? false;
  const canSend = (text.trim().length > 0 || imageUrl.trim().length > 0 || !!file) && !sending;

  // A previously broken URL must not keep the preview hidden once the URL changes.
  useEffect(() => {
    setUrlPreviewFailed(false);
  }, [imageUrl]);

  const resetFileInput = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const pickFile = (f: File | null) => {
    setError(null);
    if (!f) return;
    if (f.size > MAX_FILE_BYTES) {
      setError('Fayl hajmi 15MB dan oshmasligi kerak.');
      resetFileInput();
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(',')[1] || '';
      setFile({ name: f.name, type: f.type, size: f.size, base64, dataUrl });
      // Fayl tanlansa URL maydonini tozalaymiz (bittasi yetarli).
      setImageUrl('');
    };
    reader.readAsDataURL(f);
  };

  const clearFile = () => {
    setFile(null);
    resetFileInput();
  };

  const handleSend = () => {
    setError(null);
    setResult(null);
    if (!canSend) return;
    setConfirmOpen(true);
  };

  const doSend = async () => {
    setSending(true);
    try {
      const payload: Record<string, string> = { text: text.trim() };
      if (file) {
        payload.fileBase64 = file.base64;
        payload.fileName = file.name;
        payload.mimeType = file.type || 'application/octet-stream';
      } else if (imageUrl.trim()) {
        payload.imageUrl = imageUrl.trim();
      }

      const { data } = await api.post('/admin/broadcast', payload);
      setResult(data.data as BroadcastResult);
      setText('');
      setImageUrl('');
      clearFile();
    } catch (err: unknown) {
      setError(errorMessage(err, 'Xabar yuborishda xatolik yuz berdi.'));
    }
    setSending(false);
    setConfirmOpen(false);
  };

  const nearLimit = text.length > MAX_TEXT * 0.9;

  return (
    <Page>
      <PageHeader
        title="Xabar yuborish"
        description="Barcha faol Telegram foydalanuvchilariga matn, rasm yoki fayl yuboring."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <Card>
          <form
            className="space-y-6 p-5 sm:p-6"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <Textarea
              label="Xabar matni"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={7}
              maxLength={MAX_TEXT}
              placeholder="Foydalanuvchilarga yubormoqchi bo'lgan xabaringiz..."
              hint={<>HTML qo'llab-quvvatlanadi: &lt;b&gt;qalin&lt;/b&gt;, &lt;i&gt;kursiv&lt;/i&gt;</>}
              counter={
                <span className={cn('num', nearLimit ? 'text-amber-300' : 'text-slate-400')} aria-live="polite">
                  {text.length}/{MAX_TEXT}
                </span>
              }
            />

            <div className="flex flex-col gap-1.5">
              <p id={fileLabelId} className="text-sm font-medium text-slate-200">
                Rasm yoki fayl (ixtiyoriy)
              </p>

              {!file ? (
                <button
                  type="button"
                  aria-labelledby={fileLabelId}
                  aria-describedby={fileHintId}
                  onClick={() => fileInputRef.current?.click()}
                  className="group flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-surface-700 bg-surface-950/40 px-4 py-7 text-slate-300 transition-colors hover:border-amber-400/50 hover:bg-amber-400/[0.03] hover:text-slate-100"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-800 text-slate-300 transition-colors group-hover:bg-amber-400/15 group-hover:text-amber-200">
                    <Upload className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-medium">Fayl tanlash uchun bosing</span>
                  <span id={fileHintId} className="text-xs text-slate-400">
                    Rasm yoki hujjat · maksimal 15MB
                  </span>
                </button>
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-surface-700 bg-surface-950/50 p-3">
                  {isImageFile ? (
                    <img src={file.dataUrl} alt="" className="h-12 w-12 flex-shrink-0 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-300">
                      <FileText className="h-6 w-6" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-100">{file.name}</p>
                    <p className="num text-xs text-slate-400">{humanSize(file.size)}</p>
                  </div>
                  <IconButton icon={X} label="O'chirish" size="sm" variant="danger" onClick={clearFile} />
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.zip"
                className="hidden"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
              />
            </div>

            {/* URL (faqat fayl tanlanmaganda) */}
            {!file && (
              <Input
                label="yoki rasm URL"
                type="url"
                inputMode="url"
                leftIcon={ImageIcon}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/rasm.jpg"
              />
            )}

            <div className="space-y-3 border-t border-surface-800 pt-5">
              <Button type="submit" variant="primary" size="lg" fullWidth icon={Send} loading={sending} disabled={!canSend}>
                {sending ? 'Yuborilmoqda...' : 'Hammaga yuborish'}
              </Button>

              {error && <Alert tone="error">{error}</Alert>}

              {result && (
                <Alert tone="success">
                  Yuborildi: <b className="num">{result.sent}</b> / <span className="num">{result.total}</span> ta.
                  {result.failed > 0 && (
                    <>
                      {' '}
                      Muvaffaqiyatsiz: <span className="num">{result.failed}</span> ta.
                    </>
                  )}
                </Alert>
              )}
            </div>
          </form>
        </Card>

        <Card className="lg:sticky lg:top-6 lg:self-start">
          <CardHeader title="Ko'rinishi (preview)" as="h2" />
          <div className="p-5 sm:p-6">
            <div className="rounded-2xl bg-[linear-gradient(160deg,#0b1424,#0e1a2e)] p-4 ring-1 ring-inset ring-surface-800">
              <div className="ml-auto max-w-[92%] overflow-hidden rounded-2xl rounded-br-md border border-surface-700/70 bg-surface-800/90 shadow-card">
                {file && isImageFile ? (
                  <img src={file.dataUrl} alt="" className="max-h-72 w-full object-cover" />
                ) : file ? (
                  <div className="flex items-center gap-3 border-b border-surface-700/70 p-3 text-sm text-slate-200">
                    <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-sky-200">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{file.name}</span>
                      <span className="num block text-xs text-slate-400">{humanSize(file.size)}</span>
                    </span>
                  </div>
                ) : imageUrl.trim() && !urlPreviewFailed ? (
                  <img
                    src={imageUrl.trim()}
                    alt=""
                    className="max-h-72 w-full object-cover"
                    onError={() => setUrlPreviewFailed(true)}
                  />
                ) : null}
                <div className="px-3.5 py-3">
                  {text.trim() ? (
                    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-100">{text}</p>
                  ) : (
                    <p className="text-sm text-slate-400">Bu yerda xabar ko'rinishi chiqadi...</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Xabar yuborish"
        description="Xabar barcha faol foydalanuvchilarga yuboriladi. Davom etasizmi?"
        confirmLabel="Hammaga yuborish"
        loading={sending}
        onConfirm={doSend}
        onCancel={() => setConfirmOpen(false)}
      />
    </Page>
  );
}
