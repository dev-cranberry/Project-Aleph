/**
 * Academic Block Floor Plan Room -> Floor Lookup
 * 
 * Source of truth: src/academic_block_layout/Academic block layout.json
 * Maps classrooms, labs, tutorial rooms, and lecture theatres to their respective floors.
 */

export const ACADEMIC_BLOCK_FLOORS = {
  // Lower Level -1
  'CR-1': 'Lower Level -1',
  'CR-2': 'Lower Level -1',

  // Ground Floor
  'CR-3': 'Ground Floor',
  'CR-4': 'Ground Floor',
  'CL-7': 'Ground Floor',
  'CL-8': 'Ground Floor',
  'LT-1': 'Ground Floor',
  'LT-2': 'Ground Floor',
  'DLC': 'Ground Floor',
  'LRC': 'Ground Floor',
  'AUDITORIUM': 'Ground Floor',
  'AMPHITHEATRE': 'Ground Floor',

  // First Floor
  'CR-5': '1st Floor',
  'CR-6': '1st Floor',
  'CR-7': '1st Floor',
  'CR-8': '1st Floor',
  'CR-9': '1st Floor',
  'CR-10': '1st Floor',
  'TR-1': '1st Floor',
  'TR-2': '1st Floor',
  'TR-3': '1st Floor',
  'TR-4': '1st Floor',
  'CL-9': '1st Floor',
  'CL-10': '1st Floor',
  'CL-11': '1st Floor',
  'LT-3': '1st Floor',
  'ECL-6': '3rd Floor',
  'PHLAB-1': '1st Floor',

  // Second Floor
  'CR-11': '2nd Floor',
  'CR-12': '2nd Floor',
  'TR-5': '2nd Floor',
  'TR-6': '2nd Floor',
  'TR-7': '2nd Floor',
  'CL-1': '2nd Floor',
  'CL-2': '2nd Floor',
  'GENOMELAB': '2nd Floor',
  'ECL-3': '2nd Floor',
  'ECL-4': '2nd Floor',
  'ECL-5': '3rd Floor',
  'CHARACTERIZATION LAB': '2nd Floor',

  // Third Floor
  'CL-3': '3rd Floor',
  'CL-4': '3rd Floor',
  'CL-5': '3rd Floor',
  'CL-6': '3rd Floor',
  'CL-12': '3rd Floor',
  'ECL-1': '1st Floor',
  'ECL-2': '2nd Floor',
  'ECL-7': '3rd Floor',
  'PHLAB-2': '3rd Floor',
  'LANGULAB': '3rd Floor',
  'EMLAB': 'Ground Floor (Civil)',
  'GDROOM': '3rd Floor',
  'CVD LAB': '3rd Floor',
  'MATERIAL SCIENCE LAB': '3rd Floor',
  'PROBIOTICS LAB': '3rd Floor',
  'SERVER ROOM': '3rd Floor',
  'ECL-8': '3rd Floor',

  // Fourth Floor
  'CR-13': 'Ground Floor (Civil)',
  'CR-14': 'Ground Floor (Civil)',
  'CR-15': 'Ground Floor (Civil)',
  'CR-16': '4th Floor',
  'CR-17': '4th Floor',
  'CR-18': '4th Floor',
  'CR-19': '4th Floor',
  'TR-8': 'Ground Floor (Civil)',
  'TR-9': 'Ground Floor (Civil)',

  // Department & Engineering Labs
  'CADLAB': 'Ground Floor (Civil)',
  'CAD': 'Ground Floor (Civil)',
  'DRAWR': 'Ground Floor (Civil)',
  'BIOCHEMLAB': '2nd Floor',
  'BIL': '2nd Floor',
  'BPL': '3rd Floor',
  'MICROLAB': '4th Floor',
  'PTCLAB': '4th Floor',
  'ALAB-1': '3rd Floor',
  'ALAB-2': '3rd Floor',
  'HILAB': 'Ground Floor (Civil)',
  'CONCLAB': 'Ground Floor (Civil)',
  'SURVLAB': 'Ground Floor (Civil)',
  'GEOLAB': 'Ground Floor (Civil)',
  'ENVLAB': 'Ground Floor (Civil)',
  'FMLAB': 'Ground Floor (Civil)',
  'WORKLAB': 'Ground Floor (Civil)',
  'WORKSHOP': 'Ground Floor (Civil)',
  'UG-1': '4th Floor',
  'UG-2': '4th Floor',
}

/**
 * Normalizes variations of room names (e.g. CR08 -> CR-8, TR6 -> TR-6, CL31 -> CL-3).
 * Returns canonical key matching ACADEMIC_BLOCK_FLOORS, or raw normalized string if unknown.
 */
function normalizeSingleRoom(raw) {
  if (!raw) return null
  let s = raw.trim().toUpperCase()

  // Remove teacher codes in parentheses e.g. (SMA), (RIV)
  s = s.replace(/\([^)]*\)/g, '').trim()

  // Remove leading batch codes e.g. ", 24L11,24N11,24I14,24A110"
  s = s.replace(/^[, 0-9A-Z]+(?=\b(LT|CR|TR|CL|ECL)\d)/i, '').trim()

  // Classrooms: CR1, CR01, CR-01, CR-1, CR 1
  let m = s.match(/^CR[-\s]?0*(\d+)$/i)
  if (m) {
    const num = parseInt(m[1], 10)
    return `CR-${num}`
  }

  // Tutorial rooms: TR1, TR01, TR-1
  m = s.match(/^TR[-\s]?0*(\d+)$/i)
  if (m) {
    const num = parseInt(m[1], 10)
    return `TR-${num}`
  }

  // Lecture Theatres: LT1, LT01, LT-1
  m = s.match(/^LT[-\s]?0*(\d+)$/i)
  if (m) {
    const num = parseInt(m[1], 10)
    return `LT-${num}`
  }

  // Computer Labs: CL1, CL01, CL1A, CL1B, CL31, CL32, CL3_1, CL3_2, etc.
  m = s.match(/^CL[-\s]?0*(\d+)(?:[A-Z]|_\d+|\d)?$/i)
  if (m) {
    // Multi-digit lab designations like CL31/CL32 (Lab 3 section 1/2), CL81/CL82 (Lab 8 section 1/2)
    if (m[1].length === 2 && !['10', '11', '12'].includes(m[1])) {
      const firstDigit = parseInt(m[1][0], 10)
      return `CL-${firstDigit}`
    }
    const num = parseInt(m[1], 10)
    return `CL-${num}`
  }

  // ECE Labs: ECL1, ECL01, ECL-1, ECL6, ECL3, ECL5, ECl5
  m = s.match(/^EC[L]?[-\s]?0*(\d+)$/i)
  if (m) {
    const num = parseInt(m[1], 10)
    return `ECL-${num}`
  }

  // Physics Labs: PHLAB1, PHLAB2, PHLAB-1
  m = s.match(/^PHLAB[-\s]?0*(\d+)$/i)
  if (m) {
    const num = parseInt(m[1], 10)
    return `PHLAB-${num}`
  }

  // Exact names & Specialized Labs
  if (s === 'DLC' || s === 'LRC') return 'DLC'
  if (s === 'GENOMELAB') return 'GENOMELAB'
  if (s === 'LANGULAB' || s === 'LANGUAGE LAB') return 'LANGULAB'
  if (s === 'EMLAB') return 'EMLAB'
  if (s === 'GDROOM') return 'GDROOM'
  if (s.startsWith('WORKLAB') || s === 'WORKSHOP') return 'WORKLAB'
  if (s === 'CADLAB' || s === 'CAD') return 'CADLAB'
  if (s === 'DRAWR') return 'DRAWR'
  if (s === 'BIOCHEM' || s === 'BIOCHEML' || s === 'BIOCHEMLAB') return 'BIOCHEMLAB'
  if (s === 'BIL') return 'BIL'
  if (s === 'BPL') return 'BPL'
  if (s === 'HILAB') return 'HILAB'
  if (s === 'MICROLAB') return 'MICROLAB'
  if (s === 'PTC' || s === 'PTCLAB') return 'PTCLAB'
  if (s === 'CONCLAB') return 'CONCLAB'
  if (s === 'SURVLAB') return 'SURVLAB'
  if (s === 'GEOLAB') return 'GEOLAB'
  if (s === 'ENV' || s === 'ENVLAB') return 'ENVLAB'
  if (s === 'FMLAB') return 'FMLAB'
  if (s === 'UG1' || s === 'UG-1') return 'UG-1'
  if (s === 'UG2' || s === 'UG-2') return 'UG-2'
  if (s === 'ALAB1' || s === 'ALAB-1') return 'ALAB-1'
  if (s === 'ALAB2' || s === 'ALAB-2') return 'ALAB-2'

  return s
}

/**
 * Returns the floor for a given timetable room string, or undefined if not in floor plan.
 * Handles composite rooms (e.g. "CR01/ DLC" or "DLC,CR09").
 */
export function getRoomFloor(rawRoom) {
  if (!rawRoom || typeof rawRoom !== 'string') return undefined

  // Split on delimiters like /, , or +
  const parts = rawRoom.split(/[\/,+]/).map((p) => p.trim()).filter(Boolean)
  if (parts.length === 0) return undefined

  const floors = []
  for (const part of parts) {
    const norm = normalizeSingleRoom(part)
    if (norm && ACADEMIC_BLOCK_FLOORS[norm]) {
      floors.push(ACADEMIC_BLOCK_FLOORS[norm])
    }
  }

  if (floors.length === 0) return undefined

  // Unique floors preserving order
  const uniqueFloors = Array.from(new Set(floors))
  return uniqueFloors.join(' / ')
}
