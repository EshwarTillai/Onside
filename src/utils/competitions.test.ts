import { describe, expect, it } from 'vitest'
import { getZoneFor, getZones } from './competitions'

describe('getZones', () => {
    it('gives a league its top 4 and its bottom 3', () => {
        const zones = getZones('PL', 20)
        expect(getZoneFor(1, zones)?.kind).toBe('qualify')
        expect(getZoneFor(4, zones)?.kind).toBe('qualify')
        expect(getZoneFor(5, zones)).toBeUndefined()
        expect(getZoneFor(17, zones)).toBeUndefined()
        expect(getZoneFor(18, zones)?.kind).toBe('out')
        expect(getZoneFor(20, zones)?.kind).toBe('out')
    })

    it('follows the number of teams of the league', () => {
        const zones = getZones('BL1', 18)
        expect(getZoneFor(15, zones)).toBeUndefined()
        expect(getZoneFor(16, zones)?.kind).toBe('out')
    })

    it('splits the Champions League league phase into its three outcomes', () => {
        const zones = getZones('CL', 36)
        expect(getZoneFor(8, zones)?.label).toBe('Round of 16')
        expect(getZoneFor(9, zones)?.kind).toBe('playoff')
        expect(getZoneFor(24, zones)?.kind).toBe('playoff')
        expect(getZoneFor(25, zones)?.label).toBe('Eliminated')
    })
})
