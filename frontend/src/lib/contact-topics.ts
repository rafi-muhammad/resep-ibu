import type { ContactTopic } from '@/lib/api/types'

/** Daftar topik pesan kontak demo; dipakai form publik dan panel admin. */
export const CONTACT_TOPIC_OPTIONS: { value: ContactTopic; label: string }[] = [
  { value: 'pertanyaan-resep', label: 'Pertanyaan resep' },
  { value: 'saran-fitur', label: 'Saran fitur' },
  { value: 'laporan-kesalahan', label: 'Laporan kesalahan' },
  { value: 'kerja-sama', label: 'Kerja sama' },
  { value: 'lainnya', label: 'Lainnya' },
]

const topicLabels: Record<ContactTopic, string> = Object.fromEntries(
  CONTACT_TOPIC_OPTIONS.map((option) => [option.value, option.label]),
) as Record<ContactTopic, string>

export function contactTopicLabel(topic: ContactTopic): string {
  return topicLabels[topic] ?? 'Lainnya'
}
