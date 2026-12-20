import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../api/client', () => ({ apiRequest: vi.fn() }))

import { apiRequest } from '../../../api/client'
import { compareCars, getCar, listCars } from './cars'

describe('car comparison API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('uses the shared API client for searchable catalog and specification requests', async () => {
    apiRequest
      .mockResolvedValueOnce({ data: [{ id: 8 }] })
      .mockResolvedValueOnce({ data: { id: 8 } })

    await expect(listCars({ search: 'Volt E1', per_page: 50 })).resolves.toEqual({ data: [{ id: 8 }] })
    await expect(getCar(8)).resolves.toEqual({ id: 8 })

    expect(apiRequest).toHaveBeenNthCalledWith(1, '/cars?search=Volt+E1&per_page=50')
    expect(apiRequest).toHaveBeenNthCalledWith(2, '/cars/8')
  })

  it('validates compare selection locally and requests the chosen database IDs', async () => {
    apiRequest.mockResolvedValue({ data: [{ id: 8 }, { id: 9 }] })

    await expect(compareCars([8, 9])).resolves.toEqual([{ id: 8 }, { id: 9 }])
    expect(apiRequest).toHaveBeenCalledWith('/cars/compare?ids%5B%5D=8&ids%5B%5D=9')
    await expect(compareCars([8])).rejects.toThrow('Choose between 2 and 4 cars')
    await expect(compareCars([8, 8])).rejects.toThrow('unique valid database IDs')
    expect(apiRequest).toHaveBeenCalledTimes(1)
  })
})
