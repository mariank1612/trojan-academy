import type { AttackCase } from '../../engine/types'
import { changeHealthcare } from './change-healthcare'
import { jaguarLandRover } from './jaguar-land-rover'
import { norskHydro } from './norsk-hydro'

/** Newest first. These are real events, separate from the invented story in the levels. */
export const cases: AttackCase[] = [jaguarLandRover, changeHealthcare, norskHydro]
