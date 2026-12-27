import type { Level } from '../../engine/types'
import { aFamiliarVoice } from './a-familiar-voice'
import { bossBorrowedIdentity } from './boss-borrowed-identity'
import { bossFridayPayment } from './boss-friday-payment'
import { bossLaunchDay } from './boss-launch-day'
import { bossLongWeekend } from './boss-long-weekend'
import { bossOutOfBounds } from './boss-out-of-bounds'
import { bossPoisonedUpdate } from './boss-poisoned-update'
import { bossRansomNote } from './boss-ransom-note'
import { bossWrongTurn } from './boss-wrong-turn'
import { brokenAccessControl } from './broken-access-control'
import { browserTraces } from './browser-traces'
import { crossSiteScripting } from './cross-site-scripting'
import { followTheAttack } from './follow-the-attack'
import { httpRequests } from './http-requests'
import { injection } from './injection'
import { lockedOut } from './locked-out'
import { namesPortsLocks } from './names-ports-locks'
import { passwordsUnderAttack } from './passwords-under-attack'
import { proofAndPermission } from './proof-and-permission'
import { readingTheReport } from './reading-the-report'
import { secretsAndFingerprints } from './secrets-and-fingerprints'
import { signedAndSealed } from './signed-and-sealed'
import { theInbox } from './the-inbox'
import { uninvitedProgram } from './uninvited-program'
import { whichHoleFirst } from './which-hole-first'
import { whoIsAttacking } from './who-is-attacking'
import { writtenPermission } from './written-permission'

/** In playing order. A level may only require levels that come before it. */
export const levels: Level[] = [
  httpRequests, browserTraces, namesPortsLocks, bossWrongTurn,
  whoIsAttacking, followTheAttack, whichHoleFirst, bossLongWeekend,
  theInbox, aFamiliarVoice, bossFridayPayment,
  passwordsUnderAttack, proofAndPermission, bossBorrowedIdentity,
  secretsAndFingerprints, signedAndSealed, bossPoisonedUpdate,
  brokenAccessControl, injection, crossSiteScripting, bossLaunchDay,
  uninvitedProgram, lockedOut, bossRansomNote,
  writtenPermission, readingTheReport, bossOutOfBounds,
]
