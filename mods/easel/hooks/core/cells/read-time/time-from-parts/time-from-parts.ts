import Calendar from '../../../calendar'
import type Types from '../../types'
import { unread } from '../../unread'
import { isDifferentIn } from './is-different-in'
import { timeOfWallClock } from './time-of-wall-clock'

/**
 * A month counts as its name or an abbreviation of at least three letters
 * (`Sept`, `March`), so `Market` is not March.
 *
 * @param monthName the word in the month position
 * @returns the month field, or -1 when the word is no month
 */
function monthIndexOf(monthName: string): number {
  return monthName.length < 3
    ? -1
    : Calendar.MONTH_NAMES.findIndex(name => name.startsWith(monthName))
}

/**
 * Turns the groups of a matched date into its instant, in ms since the epoch.
 *
 * `Date` rolls Feb 30 over to Mar 2, so the fields must read back the same.
 *
 * @param parts the named groups of the match
 * @returns the instant, or that there is no such date
 */
export function timeFromParts(parts: Types.MatchGroups): Types.TimeRead {
  const { year, month = '1', day = '1', monthName } = parts
  const { hour = '0', minute = '0', second = '0' } = parts
  const isNumberedMonth = monthName === undefined
  const fields = [
    year,
    isNumberedMonth
      ? Number(month) - 1
      : monthIndexOf(monthName),
    day,
    hour,
    minute,
    second,
  ].map(Number)
  const wallMs = Calendar.wallClockMs(fields)
  const isRolledOver = fields.some(
    isDifferentIn(Calendar.calendarFieldsAt(wallMs, 'UTC')),
  )

  return isRolledOver ? unread('no such date') : timeOfWallClock(wallMs, parts)
}
