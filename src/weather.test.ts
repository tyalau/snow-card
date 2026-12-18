import { describe, expect, test } from 'vitest'
import { precipitationLayer, weatherState } from './weather.ts'

describe('weatherState', () => {
  test.each([
    [45, 'fog'],
    [48, 'fog'],
    [51, 'rain'],
    [57, 'rain'],
    [65, 'rain'],
    [67, 'rain'],
    [71, 'light'],
    [73, 'snow'],
    [75, 'heavy'],
    [77, 'light'],
    [82, 'rain'],
    [85, 'light'],
    [86, 'heavy'],
    [95, 'storm'],
    [96, 'storm'],
    [99, 'storm'],
  ] as const)('code %i is %s whatever the cloud cover', (code, expected) => {
    expect(weatherState(code, 0)).toBe(expected)
    expect(weatherState(code, 100)).toBe(expected)
  })

  test.each([
    [0, 'clear'],
    [24, 'clear'],
    [25, 'partly'],
    [64, 'partly'],
    [65, 'cloudy'],
    [100, 'cloudy'],
  ] as const)('a clear-sky code with %i%% cloud is %s', (cloudPct, expected) => {
    expect(weatherState(2, cloudPct)).toBe(expected)
  })

  test('a code that is not in the table uses the cloud rule', () => {
    expect(weatherState(1234, 10)).toBe('clear')
  })
})

describe('precipitationLayer', () => {
  test('a thunderstorm is heavy snow at 1 °C and below, rain above', () => {
    expect(precipitationLayer('storm', 1)).toBe('heavy')
    expect(precipitationLayer('storm', -8)).toBe('heavy')
    expect(precipitationLayer('storm', 2)).toBe('rain')
  })

  test('other states do not depend on the temperature', () => {
    expect(precipitationLayer('rain', -10)).toBe('rain')
    expect(precipitationLayer('snow', 10)).toBe('snow')
    expect(precipitationLayer('fog', 0)).toBe('none')
    expect(precipitationLayer('clear', 0)).toBe('none')
  })
})
