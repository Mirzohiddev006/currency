import { useEffect, useState } from 'react';
import { CheckCircle, ChevronLeft, ChevronRight, RefreshCw, XCircle } from 'lucide-react';
import { api } from '../lib/api';
import { EMPTY_TEXT } from '../lib/empty';
import { formatCount, timeAgo } from '../lib/format';
import PageHeader, { Page } from '../components/layout/PageHeader';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  SearchInput,
  SkeletonRows,
  Table,
  TableStateRow,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from '../components/ui';

interface UserRow {
  id: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  isActive: boolean;
  subscribedAt: string;
  _count?: { requests: number };
}

interface Meta {
  total: number;
  pages: number;
}

const PAGE_SIZE = 20;

export default function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const loadUsers = async (nextPage = 1) => {
    setLoading(true);

    try {
      const { data } = await api.get(`/admin/users?page=${nextPage}&limit=${PAGE_SIZE}`);
      setUsers(data.data);
      setMeta(data.meta);
      setLoadFailed(false);
    } catch {
      setUsers([]);
      setMeta(null);
      setLoadFailed(true);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadUsers(page);
  }, [page]);

  const filtered = users.filter((user) => {
    if (!search) {
      return true;
    }

    const query = search.toLowerCase();
    return (
      user.username?.toLowerCase().includes(query) ||
      user.firstName?.toLowerCase().includes(query) ||
      user.phone?.toLowerCase().includes(query)
    );
  });

  return (
    <Page>
      <PageHeader
        title="Foydalanuvchilar"
        description={meta ? <>Jami: <span className="num text-slate-200">{formatCount(meta.total)}</span> ta foydalanuvchi</> : undefined}
        actions={
          <Button icon={RefreshCw} spinIcon loading={loading} onClick={() => loadUsers(page)}>
            Yangilash
          </Button>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-surface-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <SearchInput
            label="Qidirish"
            placeholder="Qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:max-w-xs"
          />
          {search && !loading && (
            <p className="num text-xs text-slate-400" aria-live="polite">
              {filtered.length} / {users.length}
            </p>
          )}
        </div>

        {loadFailed && !loading ? (
          <ErrorState onRetry={() => loadUsers(page)} />
        ) : (
          <Table caption="Foydalanuvchilar" wrapperClassName="max-h-[calc(100vh-18rem)] min-h-[16rem]">
            <THead sticky>
              <tr>
                <TH numeric className="w-12">#</TH>
                <TH>Foydalanuvchi</TH>
                <TH>Username</TH>
                <TH>Telefon</TH>
                <TH>Holat</TH>
                <TH numeric>So'rovlar</TH>
                <TH numeric>Qo'shilgan</TH>
              </tr>
            </THead>
            <TBody>
              {loading ? (
                <SkeletonRows cols={7} rows={8} />
              ) : filtered.length ? (
                filtered.map((user, index) => {
                  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Nomsiz';
                  return (
                    <TR key={user.id}>
                      <TD numeric muted className="text-xs">
                        {(page - 1) * PAGE_SIZE + index + 1}
                      </TD>
                      <TD>
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-amber-400/10 text-sm font-semibold text-amber-200 ring-1 ring-inset ring-amber-400/20"
                            aria-hidden="true"
                          >
                            {(user.firstName || user.username || '?')[0].toUpperCase()}
                          </div>
                          <span className="max-w-[14rem] truncate font-medium text-slate-100" title={fullName}>
                            {fullName}
                          </span>
                        </div>
                      </TD>
                      <TD muted>
                        <span className="font-mono text-xs">{user.username ? `@${user.username}` : '-'}</span>
                      </TD>
                      <TD>
                        <span className="num whitespace-nowrap text-xs">{user.phone || '-'}</span>
                      </TD>
                      <TD>
                        {user.isActive ? (
                          <Badge tone="success" icon={CheckCircle}>
                            Faol
                          </Badge>
                        ) : (
                          <Badge tone="danger" icon={XCircle}>
                            Nofaol
                          </Badge>
                        )}
                      </TD>
                      <TD numeric>{formatCount(user._count?.requests || 0)}</TD>
                      <TD muted className="whitespace-nowrap text-right text-xs">
                        <time dateTime={user.subscribedAt} title={new Date(user.subscribedAt).toLocaleString('uz-UZ')}>
                          {timeAgo(user.subscribedAt)}
                        </time>
                      </TD>
                    </TR>
                  );
                })
              ) : (
                <TableStateRow colSpan={7}>
                  <EmptyState className="my-3" message={EMPTY_TEXT} />
                </TableStateRow>
              )}
            </TBody>
          </Table>
        )}

        {meta && meta.pages > 1 && (
          <div className="flex flex-col gap-3 border-t border-surface-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="num text-sm text-slate-400" aria-live="polite">
              {(page - 1) * PAGE_SIZE + 1}-{Math.min(page * PAGE_SIZE, meta.total)} / {meta.total}
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                icon={ChevronLeft}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1 || loading}
              >
                Oldingi
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setPage((current) => Math.min(meta.pages, current + 1))}
                disabled={page === meta.pages || loading}
              >
                Keyingi
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </Page>
  );
}
