/**
 * Calculate age from birthday
 */
export function calculateAge(birthday: string | Date | null | undefined): number {
  if (!birthday) return 0

  const birthDate = typeof birthday === 'string' ? new Date(birthday) : birthday

  // Check for invalid date
  if (isNaN(birthDate.getTime())) return 0

  const today = new Date()

  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()

  // If birthday hasn't occurred this year yet, subtract 1
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }

  return age
}

/**
 * Format birthday as readable string
 */
export function formatBirthday(birthday: string | Date | null | undefined): string {
  if (!birthday) return 'Unknown'

  const birthDate = typeof birthday === 'string' ? new Date(birthday) : birthday

  // Check for invalid date
  if (isNaN(birthDate.getTime())) return 'Unknown'

  return birthDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })
}

/**
 * Check if birthday is coming up soon (within days)
 */
export function isBirthdaySoon(birthday: string | Date | null | undefined, withinDays: number = 30): boolean {
  if (!birthday) return false

  const birthDate = typeof birthday === 'string' ? new Date(birthday) : birthday

  // Check for invalid date
  if (isNaN(birthDate.getTime())) return false

  const today = new Date()

  // Get this year's birthday
  const thisYearBirthday = new Date(
    today.getFullYear(),
    birthDate.getMonth(),
    birthDate.getDate()
  )

  // If birthday already passed this year, check next year
  if (thisYearBirthday < today) {
    thisYearBirthday.setFullYear(today.getFullYear() + 1)
  }

  // Calculate days until birthday
  const daysUntil = Math.ceil((thisYearBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

  return daysUntil >= 0 && daysUntil <= withinDays
}

/**
 * Get days until next birthday
 */
export function daysUntilBirthday(birthday: string | Date | null | undefined): number {
  if (!birthday) return 0

  const birthDate = typeof birthday === 'string' ? new Date(birthday) : birthday

  // Check for invalid date
  if (isNaN(birthDate.getTime())) return 0

  const today = new Date()

  // Get this year's birthday
  const thisYearBirthday = new Date(
    today.getFullYear(),
    birthDate.getMonth(),
    birthDate.getDate()
  )

  // If birthday already passed this year, check next year
  if (thisYearBirthday < today) {
    thisYearBirthday.setFullYear(today.getFullYear() + 1)
  }

  // Calculate days until birthday
  return Math.ceil((thisYearBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

/**
 * Get birthday month (1-12)
 */
export function getBirthdayMonth(birthday: string | Date | null | undefined): number {
  if (!birthday) return 0

  const birthDate = typeof birthday === 'string' ? new Date(birthday) : birthday

  // Check for invalid date
  if (isNaN(birthDate.getTime())) return 0

  return birthDate.getMonth() + 1 // Add 1 because getMonth() returns 0-11
}
