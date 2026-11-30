import { test, expect } from '@jest/globals'

test('MSW intercepta la consulta REST de destinos', async () => {
  const respuesta = await fetch('http://localhost:4000/destinos')
  const destinos = await respuesta.json()

  expect(respuesta.status).toBe(200)
  expect(destinos).toHaveLength(1)
  expect(destinos[0].nombre).toBe('Santiago')
})