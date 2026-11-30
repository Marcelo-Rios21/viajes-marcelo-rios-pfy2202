import { jest, test, expect } from '@jest/globals'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { graphql, HttpResponse } from 'msw'
import { server } from '../tests/mocks/server.js'

jest.unstable_mockModule('./config/api.js', () => ({
  API_BASE_URL: 'http://localhost:4000',
}))

const { default: App } = await import('./App.jsx')

const apiGraphQL = graphql.link('http://localhost:4000/graphql')

test('permite navegar del listado al detalle y volver', async () => {
  let destinoConsultado = null

  server.use(
    apiGraphQL.query('OpcionesDestino', ({ variables }) => {
      destinoConsultado = variables.id

      return HttpResponse.json({
        data: {
          vuelos: [],
          hoteles: [],
        },
      })
    }),
  )

  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>,
  )

  expect(
    await screen.findByRole('heading', { name: 'Santiago' }),
  ).toBeInTheDocument()

  fireEvent.click(
    screen.getByRole('link', { name: 'Ver detalle del destino' }),
  )

  expect(
    await screen.findByRole('heading', { name: 'Vuelos y hoteles' }),
  ).toBeInTheDocument()

  expect(
    await screen.findByText('No se encontraron vuelos para este destino.'),
  ).toBeInTheDocument()

  expect(destinoConsultado).toBe('1')

  fireEvent.click(
    screen.getByRole('link', { name: 'Volver a destinos' }),
  )

  expect(
    await screen.findByRole('heading', { name: 'Santiago' }),
  ).toBeInTheDocument()

  expect(
    screen.queryByRole('heading', { name: 'Vuelos y hoteles' }),
  ).not.toBeInTheDocument()
})
