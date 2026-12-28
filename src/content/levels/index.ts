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
import { module02 } from './module-02'
import { module07 } from './module-07'
import { module09 } from './module-09'
import { module14 } from './module-14'
import { module15 } from './module-15'
import { module16 } from './module-16'
import { module17 } from './module-17'
import { module18 } from './module-18'
import { module19 } from './module-19'
import { module20 } from './module-20'
import { module21 } from './module-21'
import { module22 } from './module-22'
import { module23 } from './module-23'

/** In playing order. A level may only require levels that come before it. */
export const levels: Level[] = [
  httpRequests, browserTraces, namesPortsLocks, bossWrongTurn,
  ...module02,
  whoIsAttacking, followTheAttack, whichHoleFirst, bossLongWeekend,
  theInbox, aFamiliarVoice, bossFridayPayment,
  passwordsUnderAttack, proofAndPermission, bossBorrowedIdentity,
  secretsAndFingerprints, signedAndSealed, bossPoisonedUpdate,
  ...module07,
  brokenAccessControl, injection, crossSiteScripting, bossLaunchDay,
  ...module09,
  uninvitedProgram, lockedOut, bossRansomNote,
  writtenPermission, readingTheReport, bossOutOfBounds,
  ...module14, ...module15, ...module16, ...module17,
  ...module18, ...module19, ...module20, ...module21, ...module22,
  ...module23,
]
