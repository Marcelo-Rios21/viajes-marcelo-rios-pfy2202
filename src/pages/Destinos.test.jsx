import { jest, test, expect } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { http, HttpResponse } from 'msw'
import { server } from '../../tests/mocks/server.js'

jest.unstable_mockModule('../config/api.js', () => ({
  API_BASE_URL: 'http://localhost:4000',
}))

const { default: Destinos } = await import('./Destinos.jsx')

function renderizarDestinos() {
  return render(
    <MemoryRouter>
      <Destinos />
    </MemoryRouter>,
  )
}

test('muestra los destinos obtenidos mediante REST', async () => {
  renderizarDestinos()

  expect(
    await screen.findByRole('heading', { name: 'Santiago' }),
  ).toBeInTheDocument()

  expect(screen.getByText('Chile')).toBeInTheDocument()
  expect(screen.getByText('Cerro San Cristóbal')).toBeInTheDocument()
})

test('incluye un enlace al detalle del destino', async () => {
  renderizarDestinos()

  const enlace = await screen.findByRole('link', {
    name: 'Ver detalle del destino',
  })

  expect(enlace).toHaveAttribute('href', '/destinos/1')
})

test('muestra un mensaje cuando REST devuelve una lista vacia', async () => {
  server.use(
    http.get('*/destinos', () => HttpResponse.json([])),
  )

  renderizarDestinos()

  expect(
    await screen.findByText('No hay destinos disponibles.'),
  ).toBeInTheDocument()
})

test('muestra un error cuando REST falla', async () => {
  server.use(
    http.get('*/destinos', () =>
      HttpResponse.json({ error: 'Error interno' }, { status: 500 }),
    ),
  )

  renderizarDestinos()

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No se pudieron cargar los destinos',
  )
})