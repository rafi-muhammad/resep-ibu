import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, Users } from 'lucide-react'
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'

import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Dialog,
  EmptyState,
  FileInput,
  FormField,
  IconButton,
  Input,
  Select,
  Textarea,
  useToast,
} from '@/components/ui'
import { repositories } from '@/lib/api'
import type { Status, TeamMember } from '@/lib/api/types'
import { AVATAR_ACCEPT, AVATAR_MAX_BYTES, toAvatarDataUrl } from '@/lib/image-upload'

export interface TeamEditorProps {
  members: TeamMember[]
  onChange: (members: TeamMember[]) => void
}

const statusLabels: Record<Status, string> = {
  active: 'Aktif',
  inactive: 'Nonaktif',
}

const statusOptions = [
  { value: 'active', label: 'Aktif' },
  { value: 'inactive', label: 'Nonaktif' },
]

interface MemberDraft {
  name: string
  role: string
  bio: string
  avatar: string
  status: Status
}

interface MemberErrors {
  name?: string
  role?: string
  bio?: string
}

const LIMITS = { nameMin: 3, nameMax: 60, roleMin: 3, roleMax: 60, bioMax: 240 }

const DEFAULT_TEAM_AVATAR = '/media/avatars/default.webp'

function sortMembers(members: TeamMember[]): TeamMember[] {
  return [...members].sort((a, b) => a.order - b.order)
}

interface TeamMemberDialogProps {
  open: boolean
  member: TeamMember | null
  onClose: () => void
  onSaved: (member: TeamMember, mode: 'create' | 'edit') => void
}

function TeamMemberDialog({ open, member, onClose, onSaved }: TeamMemberDialogProps) {
  const [draft, setDraft] = useState<MemberDraft>({
    name: '',
    role: '',
    bio: '',
    avatar: DEFAULT_TEAM_AVATAR,
    status: 'active',
  })
  const [errors, setErrors] = useState<MemberErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    // oxlint-disable-next-line react/set-state-in-effect
    setDraft({
      name: member?.name ?? '',
      role: member?.role ?? '',
      bio: member?.bio ?? '',
      avatar: member?.avatar || DEFAULT_TEAM_AVATAR,
      status: member?.status ?? 'active',
    })
    // oxlint-disable-next-line react/set-state-in-effect
    setErrors({})
    // oxlint-disable-next-line react/set-state-in-effect
    setFormError(null)
    // oxlint-disable-next-line react/set-state-in-effect
    setUploadError(null)
  }, [open, member])

  function validate(): MemberErrors {
    const next: MemberErrors = {}
    const name = draft.name.trim()
    const role = draft.role.trim()

    if (name.length < LIMITS.nameMin || name.length > LIMITS.nameMax) {
      next.name = `Nama harus ${LIMITS.nameMin}–${LIMITS.nameMax} karakter.`
    }

    if (role.length < LIMITS.roleMin || role.length > LIMITS.roleMax) {
      next.role = `Peran harus ${LIMITS.roleMin}–${LIMITS.roleMax} karakter.`
    }

    if (draft.bio.trim().length > LIMITS.bioMax) {
      next.bio = `Bio maksimal ${LIMITS.bioMax} karakter.`
    }

    return next
  }

  async function handleAvatarFile(file: File | null) {
    if (!file) return

    setUploading(true)
    setUploadError(null)

    try {
      const dataUrl = await toAvatarDataUrl(file)
      setDraft((previous) => ({ ...previous, avatar: dataUrl }))
    } catch (cause) {
      setUploadError(cause instanceof Error ? cause.message : 'Foto gagal diunggah. Coba lagi.')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitting || uploading) return

    const nextErrors = validate()
    setErrors(nextErrors)
    setFormError(null)

    if (Object.keys(nextErrors).length > 0) {
      document
        .getElementById(nextErrors.name ? 'team-name' : nextErrors.role ? 'team-role' : 'team-bio')
        ?.focus()
      return
    }

    setSubmitting(true)

    try {
      const saved = await repositories.content.saveTeam({
        id: member?.id,
        name: draft.name.trim(),
        role: draft.role.trim(),
        bio: draft.bio.trim(),
        avatar: draft.avatar,
        status: draft.status,
      })
      onSaved(saved, member ? 'edit' : 'create')
    } catch (cause) {
      setFormError(
        cause instanceof Error ? cause.message : 'Anggota tim gagal disimpan. Coba lagi.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!submitting) onClose()
      }}
      title={member ? 'Ubah anggota tim' : 'Tambah anggota tim'}
      size="md"
      footer={
        <>
          <Button variant="secondary" disabled={submitting} onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="team-member-form" loading={submitting} disabled={uploading}>
            {member ? 'Simpan perubahan' : 'Simpan anggota'}
          </Button>
        </>
      }
    >
      <form
        id="team-member-form"
        className="flex flex-col gap-4"
        noValidate
        onSubmit={handleSubmit}
      >
        {formError ? (
          <Alert tone="danger" title="Anggota tim gagal disimpan">
            {formError}
          </Alert>
        ) : null}

        <div className="flex flex-col gap-3 rounded-md border border-border bg-surface/50 p-3 sm:flex-row sm:items-center">
          <Avatar src={draft.avatar} name={draft.name || 'Anggota tim'} size="xl" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-small font-bold text-brown">Foto anggota</p>
            <p className="text-label text-muted">
              Unggah foto agar kartu tim di halaman tentang menampilkan wajah anggota.
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="self-start"
              disabled={submitting || uploading}
              onClick={() => setDraft((previous) => ({ ...previous, avatar: DEFAULT_TEAM_AVATAR }))}
            >
              Pakai foto bawaan
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="team-avatar-upload" className="text-small font-bold text-brown">
            Unggah foto tim
          </label>
          <FileInput
            id="team-avatar-upload"
            accept={AVATAR_ACCEPT}
            maxSize={AVATAR_MAX_BYTES}
            disabled={submitting || uploading}
            onFile={(file) => void handleAvatarFile(file)}
          />
          <p className="text-small text-muted">JPG, PNG, atau WebP. Maksimal 2 MB.</p>
          {uploading ? (
            <p role="status" className="text-small text-muted">
              Memproses foto…
            </p>
          ) : null}
          {uploadError ? (
            <p role="alert" className="text-small font-bold text-danger">
              {uploadError}
            </p>
          ) : null}
        </div>

        <FormField
          id="team-name"
          label="Nama"
          required
          error={errors.name}
          hint={`${LIMITS.nameMin}–${LIMITS.nameMax} karakter.`}
        >
          <Input
            value={draft.name}
            maxLength={LIMITS.nameMax}
            disabled={submitting}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              setDraft((previous) => ({ ...previous, name: event.target.value }))
              setErrors((previous) => ({ ...previous, name: undefined }))
            }}
          />
        </FormField>

        <FormField
          id="team-role"
          label="Peran"
          required
          error={errors.role}
          hint={`${LIMITS.roleMin}–${LIMITS.roleMax} karakter.`}
        >
          <Input
            value={draft.role}
            maxLength={LIMITS.roleMax}
            disabled={submitting}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              setDraft((previous) => ({ ...previous, role: event.target.value }))
              setErrors((previous) => ({ ...previous, role: undefined }))
            }}
          />
        </FormField>

        <FormField
          id="team-bio"
          label="Bio"
          error={errors.bio}
          hint={`Maksimal ${LIMITS.bioMax} karakter.`}
        >
          <Textarea
            value={draft.bio}
            maxLength={LIMITS.bioMax}
            rows={3}
            disabled={submitting}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) => {
              setDraft((previous) => ({ ...previous, bio: event.target.value }))
              setErrors((previous) => ({ ...previous, bio: undefined }))
            }}
          />
        </FormField>

        <FormField id="team-status" label="Status">
          <Select
            value={draft.status}
            options={statusOptions}
            disabled={submitting}
            onChange={(event) =>
              setDraft((previous) => ({ ...previous, status: event.target.value as Status }))
            }
          />
        </FormField>
      </form>
    </Dialog>
  )
}

/** Editor anggota tim: tambah, ubah, hapus, dan atur urutan tampil. */
export function TeamEditor({ members, onChange }: TeamEditorProps) {
  const { toast } = useToast()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<TeamMember | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<TeamMember | null>(null)
  const [pending, setPending] = useState(false)

  const ordered = sortMembers(members)

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(member: TeamMember) {
    setEditing(member)
    setFormOpen(true)
  }

  function handleSaved(saved: TeamMember, mode: 'create' | 'edit') {
    const next =
      mode === 'create'
        ? [...members, saved]
        : members.map((member) => (member.id === saved.id ? saved : member))
    onChange(sortMembers(next))
    toast({
      title: mode === 'create' ? 'Anggota tim ditambahkan' : 'Anggota tim diperbarui',
      description: `${saved.name} tampil di halaman tentang.`,
      tone: 'success',
    })
    setFormOpen(false)
    setEditing(null)
  }

  async function handleMove(index: number, direction: -1 | 1) {
    if (pending) return

    const current = ordered[index]
    const swap = ordered[index + direction]
    if (!current || !swap) return

    setPending(true)

    try {
      await repositories.content.saveTeam({
        id: current.id,
        name: current.name,
        role: current.role,
        bio: current.bio,
        status: current.status,
        order: swap.order,
      })
      await repositories.content.saveTeam({
        id: swap.id,
        name: swap.name,
        role: swap.role,
        bio: swap.bio,
        status: swap.status,
        order: current.order,
      })
      onChange(
        sortMembers(
          members.map((member) => {
            if (member.id === current.id) return { ...member, order: swap.order }
            if (member.id === swap.id) return { ...member, order: current.order }
            return member
          }),
        ),
      )
      toast({
        title: 'Urutan tim diperbarui',
        description: `${current.name} dipindah ${direction === -1 ? 'ke atas' : 'ke bawah'}.`,
        tone: 'success',
      })
    } catch (cause) {
      toast({
        title: 'Urutan gagal diubah',
        description: cause instanceof Error ? cause.message : 'Coba lagi.',
        tone: 'danger',
      })
    } finally {
      setPending(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget || pending) return

    setPending(true)

    try {
      await repositories.content.removeTeam(deleteTarget.id)
      onChange(members.filter((member) => member.id !== deleteTarget.id))
      toast({
        title: 'Anggota tim dihapus',
        description: `${deleteTarget.name} tidak lagi tampil di halaman tentang.`,
        tone: 'success',
      })
      setDeleteTarget(null)
    } catch (cause) {
      toast({
        title: 'Anggota tim gagal dihapus',
        description: cause instanceof Error ? cause.message : 'Coba lagi.',
        tone: 'danger',
      })
      setDeleteTarget(null)
    } finally {
      setPending(false)
    }
  }

  return (
    <Card padding="lg" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-h2 text-brown">Tim di balik layar</h2>
          <p className="text-small text-muted">
            Atur anggota tim dan urutan tampilnya di halaman publik /tentang.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="whitespace-nowrap"
          disabled={pending}
          leadingIcon={<Plus aria-hidden="true" className="h-4 w-4" />}
          onClick={openCreate}
        >
          Tambah anggota
        </Button>
      </div>

      {ordered.length === 0 ? (
        <EmptyState
          icon={<Users aria-hidden="true" className="h-6 w-6" />}
          title="Belum ada anggota tim"
          description="Tambahkan anggota tim agar bagian tim di halaman tentang terisi."
          action={<Button onClick={openCreate}>Tambah anggota</Button>}
        />
      ) : (
        <ul aria-label="Anggota tim" className="flex flex-col gap-3">
          {ordered.map((member, index) => (
            <li
              key={member.id}
              className="flex flex-col gap-3 rounded-lg border border-border bg-white p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4"
            >
              <div className="flex min-w-0 items-start gap-3">
                <img
                  src={member.avatar || DEFAULT_TEAM_AVATAR}
                  alt=""
                  width={40}
                  height={40}
                  loading="lazy"
                  className="h-10 w-10 shrink-0 rounded-full border border-border bg-surface object-cover"
                />
                <div className="flex min-w-0 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-label font-bold text-muted">#{index + 1}</span>
                    <p className="text-small font-bold break-words text-brown">{member.name}</p>
                    <Badge tone={member.status === 'active' ? 'success' : 'neutral'}>
                      {statusLabels[member.status]}
                    </Badge>
                  </div>
                  <p className="text-label text-muted">{member.role}</p>
                  {member.bio ? (
                    <p className="line-clamp-2 text-label text-muted">{member.bio}</p>
                  ) : null}
                </div>
              </div>

              <div
                role="group"
                aria-label={`Aksi untuk ${member.name}`}
                className="flex shrink-0 flex-wrap items-center gap-1 sm:justify-end"
              >
                <IconButton
                  label={`Naikkan ${member.name}`}
                  icon={<ArrowUp aria-hidden="true" className="h-4 w-4" />}
                  variant="ghost"
                  size="sm"
                  disabled={pending || index === 0}
                  onClick={() => void handleMove(index, -1)}
                />
                <IconButton
                  label={`Turunkan ${member.name}`}
                  icon={<ArrowDown aria-hidden="true" className="h-4 w-4" />}
                  variant="ghost"
                  size="sm"
                  disabled={pending || index === ordered.length - 1}
                  onClick={() => void handleMove(index, 1)}
                />
                <IconButton
                  label={`Ubah ${member.name}`}
                  icon={<Pencil aria-hidden="true" className="h-4 w-4" />}
                  variant="ghost"
                  size="sm"
                  disabled={pending}
                  onClick={() => openEdit(member)}
                />
                <IconButton
                  label={`Hapus ${member.name}`}
                  icon={<Trash2 aria-hidden="true" className="h-4 w-4" />}
                  variant="ghost"
                  size="sm"
                  className="text-danger"
                  disabled={pending}
                  onClick={() => setDeleteTarget(member)}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <TeamMemberDialog
        open={formOpen}
        member={editing}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus anggota tim ini?"
        description={
          deleteTarget
            ? `${deleteTarget.name} akan dihapus dari halaman tentang. Tindakan ini tidak bisa dibatalkan.`
            : undefined
        }
        confirmLabel="Hapus anggota"
        cancelLabel="Batal"
        tone="danger"
        pending={pending}
        onConfirm={() => void handleDelete()}
        onCancel={() => {
          if (!pending) setDeleteTarget(null)
        }}
      />
    </Card>
  )
}
