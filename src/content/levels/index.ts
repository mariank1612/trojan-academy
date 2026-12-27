import type { Level } from '../../engine/types'
import { aFamiliarVoice } from './a-familiar-voice'
import { bossBorrowedIdentity } from './boss-borrowed-identity'
import { bossFridayPayment } from './boss-friday-payment'
import { bossLongWeekend } from './boss-long-weekend'
import { bossPoisonedUpdate } from './boss-poisoned-update'
import { bossWrongTurn } from './boss-wrong-turn'
import { brokenAccessControl } from './broken-access-control'
import { browserTraces } from './browser-traces'
import { followTheAttack } from './follow-the-attack'
import { httpRequests } from './http-requests'
import { namesPortsLocks } from './names-ports-locks'
import { passwordsUnderAttack } from './passwords-under-attack'
import { proofAndPermission } from './proof-and-permission'
import { secretsAndFingerprints } from './secrets-and-fingerprints'
import { signedAndSealed } from './signed-and-sealed'
import { theInbox } from './the-inbox'
import { whichHoleFirst } from './which-hole-first'
import { whoIsAttacking } from './who-is-attacking'

/** In playing order. A level may only require levels that come before it. */
export const levels: Level[] = [
  httpRequests, browserTraces, namesPortsLocks, bossWrongTurn,
  whoIsAttacking, followTheAttack, whichHoleFirst, bossLongWeekend,
  theInbox, aFamiliarVoice, bossFridayPayment,
  passwordsUnderAttack, proofAndPermission, bossBorrowedIdentity,
  secretsAndFingerprints, signedAndSealed, bossPoisonedUpdate,
  brokenAccessControl,
]
