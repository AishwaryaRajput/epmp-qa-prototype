import type { ModelRecord, PartRecord, PicAssignment } from '../../domain'
import { getPicOn } from '../../engine'
import { INTAKE_FIELDS, trialStatusFor } from '../../mock/partIntakeFields'
import type { IntakeField } from '../../mock/partIntakeFields'
import { DEMO_TODAY } from '../scope'

export const SOURCE_LABEL: Record<NonNullable<PartRecord['origin']>, string> = { SAP: 'SAP', ENOVIA: 'ENOVIA', Manual: 'Manual (dummy)' }

/** What a part shows for one intake field, as text. Empty string when nothing is known. */
export function intakeValue(f: IntakeField, part: PartRecord, models: ModelRecord[], picAssignments: PicAssignment[]): string {
  const a = part.attrs ?? {}
  switch (f.auto) {
    case 'trialStatus':
      return trialStatusFor(models.find((m) => m.name === part.model)?.mrds, DEMO_TODAY)
    case 'createdBy':
      return a[f.key] || part.createdBy || ''
    case 'createdOn':
      return a[f.key] || part.createdAt?.slice(0, 10) || ''
    case 'createdAt':
      return a[f.key] || part.createdAt?.slice(11, 16) || ''
  }
  if (f.core === 'pic') {
    // The PIC on today's date (assignments can change), with the staff ID when the part has one.
    const name = getPicOn(part, picAssignments, DEMO_TODAY).name
    const id = f.idFrom ? a[f.idFrom] : ''
    return name && id ? `${id} - ${name}` : name
  }
  if (f.core) return String(part[f.core] ?? '')
  return a[f.key] ?? ''
}

export const DISPLAY_FIELDS: IntakeField[] = (() => {
  // Part Number and Part Name lead the table; the rest follow the order of the client sheet.
  const first: IntakeField['core'][] = ['partNo', 'partName']
  const shown = INTAKE_FIELDS.filter((f) => f.display)
  return [...first.flatMap((c) => shown.filter((f) => f.core === c)), ...shown.filter((f) => !first.includes(f.core))]
})()
