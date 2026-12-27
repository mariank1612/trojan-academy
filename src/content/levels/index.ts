import type { Level } from '../../engine/types'
import { brokenAccessControl } from './broken-access-control'
import { browserTraces } from './browser-traces'
import { httpRequests } from './http-requests'

/** In playing order. A level may only require levels that come before it. */
export const levels: Level[] = [httpRequests, browserTraces, brokenAccessControl]
