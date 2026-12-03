import { Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import {
  Avatar,
  Badge,
  Button,
  ConfirmDialog,
  Dialog,
  EmptyState,
  ErrorState,
  PageHeader,
  Spinner,
  useToast,
} from '@/components/ui'
import { useAuth } from '@/features/auth'
import { repositories } from '@/lib/api'
import type { Status, User } from '@/lib/api/types'

import { DataTable, type DataTableColumn } from './components/data-table'
import { RowActions } from './components/row-actions'
import { TableToolbar } from './components/table-toolbar'

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const roleLabels: Record<User['role'], string> = {
  admin: 'Admin',
  user: 'Pengguna',
}

const statusLabels: Record<Status, string> = {
  active: 'Aktif',
  inactive: 'Nonaktif',
}

const statusOptions = [
  { value: 'all', label: 'Semua status' },
  { value: 'active', label: 'Aktif' },
  { value: 'inactive', label: 'Nonaktif' },
]

export function AdminUsersPage() {
  const { user: currentUser } = useAuth()
  const { toast } = useToast()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState<User | null>(null)
  const [confirmDeactivate, setConfirmDeactivate] = useState<User | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  useEffect(() => {
    let active = true
    // oxlint-disable-next-line react/set-state-in-effect
    setLoading(true)
    setError(false)

    repositories.users
      .list()
      .then((items) => {
        if (!active) return
        setUsers(items)
      })
      .catch(() => {
        if (!active) return
        setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [attempt])

  const term = query.trim().toLowerCase()
  const filtered = users.filter((user) => {
    const matchesQuery =
      term.length === 0 ||
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term)
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter
    return matchesQuery && matchesStatus
  })

  async function updateStatus(user: User, status: Status) {
    if (busyId) return

    setBusyId(user.id)

    try {
      const updated = await repositories.users.updateStatus(user.id, status)
      setUsers((items) => items.map((item) => (item.id === updated.id ? updated : item)))
      toast({
        title: status === 'active' ? 'Akun diaktifkan' : 'Akun dinonaktifkan',
        description: `${updated.name} kini berstatus ${statusLabels[status].toLowerCase()}.`,
        tone: 'success',
      })
    } catch (cause) {
      toast({
        title: 'Status gagal diubah',
        description: cause instanceof Error ? cause.message : 'Coba lagi.',
        tone: 'danger',
      })
    } finally {
      setBusyId(null)
      setConfirmDeactivate(null)
    }
  }

  const columns: DataTableColumn<User>[] = [
    {
      key: 'user',
      header: 'Pengguna',
      cell: (user) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar src={user.avatar} name={user.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-small font-bold text-brown">{user.name}</p>
            <p className="truncate text-label text-muted">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Peran',
      cell: (user) => (
        <Badge tone={user.role === 'admin' ? 'accent' : 'neutral'}>{roleLabels[user.role]}</Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (user) => (
        <Badge tone={user.status === 'active' ? 'success' : 'neutral'}>
          {statusLabels[user.status]}
        </Badge>
      ),
    },
    {
      key: 'joinedAt',
      header: 'Bergabung',
      hideOnCard: true,
      cell: (user) => (
        <span className="whitespace-nowrap">{dateFormatter.format(new Date(user.joinedAt))}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      className: 'text-right',
      cell: (user) => {
        const isSelf = currentUser?.id === user.id
        const nextStatus: Status = user.status === 'active' ? 'inactive' : 'active'

        return (
          <RowActions label={`Aksi untuk ${user.name}`}>
            <Button variant="ghost" size="sm" onClick={() => setSelected(user)}>
              Detail
            </Button>
            <Button
              variant={user.status === 'active' ? 'ghost' : 'secondary'}
              size="sm"
              className={user.status === 'active' ? 'text-danger' : undefined}
              loading={busyId === user.id}
              disabled={isSelf || Boolean(busyId)}
              title={isSelf ? 'Akun sendiri tidak dapat dinonaktifkan' : undefined}
              onClick={() => {
                if (nextStatus === 'inactive') setConfirmDeactivate(user)
                else void updateStatus(user, 'active')
              }}
            >
              {user.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
            </Button>
          </RowActions>
        )
      },
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        title="Kelola pengguna"
        description="Cari akun, lihat detail, dan ubah status tanpa menampilkan data sensitif."
      />

      {error ? (
        <ErrorState
          title="Pengguna gagal dimuat"
          description="Daftar pengguna belum bisa ditampilkan. Coba lagi sebentar."
          onRetry={retry}
        />
      ) : loading ? (
        <div className="flex items-center gap-2 py-10 text-body text-muted" role="status">
          <Spinner className="h-5 w-5" />
          Memuat pengguna
        </div>
      ) : (
        <>
          <TableToolbar
            query={query}
            onQueryChange={setQuery}
            queryLabel="Cari pengguna"
            queryPlaceholder="Cari nama atau email…"
            filters={[
              {
                id: 'admin-user-status',
                label: 'Status akun',
                value: statusFilter,
                options: statusOptions,
                onChange: setStatusFilter,
              },
            ]}
            resultLabel={`${filtered.length} dari ${users.length} pengguna`}
          />

          <DataTable
            rows={filtered}
            columns={columns}
            getRowKey={(user) => user.id}
            caption="Daftar pengguna situs beserta peran dan status akun"
            empty={
              <EmptyState
                icon={<Users aria-hidden="true" className="h-6 w-6" />}
                title="Pengguna tidak ditemukan"
                description="Ubah kata kunci atau filter status untuk melihat akun lain."
                action={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setQuery('')
                      setStatusFilter('all')
                    }}
                  >
                    Reset pencarian
                  </Button>
                }
              />
            }
          />
        </>
      )}

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Detail pengguna"
        size="md"
        footer={
          <Button variant="secondary" onClick={() => setSelected(null)}>
            Tutup
          </Button>
        }
      >
        {selected ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <Avatar src={selected.avatar} name={selected.name} size="lg" />
              <div className="min-w-0">
                <p className="text-h3 text-brown">{selected.name}</p>
                <p className="text-small text-muted">{selected.email}</p>
              </div>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <dt className="text-label font-bold text-muted">Peran</dt>
                <dd>
                  <Badge tone={selected.role === 'admin' ? 'accent' : 'neutral'}>
                    {roleLabels[selected.role]}
                  </Badge>
                </dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-label font-bold text-muted">Status</dt>
                <dd>
                  <Badge tone={selected.status === 'active' ? 'success' : 'neutral'}>
                    {statusLabels[selected.status]}
                  </Badge>
                </dd>
              </div>
              <div className="flex flex-col gap-1 sm:col-span-2">
                <dt className="text-label font-bold text-muted">Bergabung</dt>
                <dd className="text-small text-ink">
                  {dateFormatter.format(new Date(selected.joinedAt))}
                </dd>
              </div>
              <div className="flex flex-col gap-1 sm:col-span-2">
                <dt className="text-label font-bold text-muted">Bio</dt>
                <dd className="text-small text-ink">{selected.bio || 'Belum diisi.'}</dd>
              </div>
            </dl>
          </div>
        ) : null}
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmDeactivate)}
        title="Nonaktifkan akun ini?"
        description={
          confirmDeactivate
            ? `${confirmDeactivate.name} tidak akan bisa masuk sampai akun diaktifkan kembali.`
            : undefined
        }
        confirmLabel="Nonaktifkan"
        cancelLabel="Batal"
        tone="danger"
        pending={Boolean(confirmDeactivate && busyId === confirmDeactivate.id)}
        onConfirm={() => {
          if (confirmDeactivate) void updateStatus(confirmDeactivate, 'inactive')
        }}
        onCancel={() => {
          if (!busyId) setConfirmDeactivate(null)
        }}
      />
    </div>
  )
}
