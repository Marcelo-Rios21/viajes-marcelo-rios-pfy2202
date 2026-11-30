import { jest, test, expect } from '@jest/globals'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route, Link } from 'react-router'
import { graphql, HttpResponse } from 'msw'
import { server } from '../../tests/mocks/server.js'

jest.unstable_mockModule('../config/api.js', () => ({
  API_BASE_URL: 'http://localhost:4000',
}))

const { default: DetalleDestino } = await import('./DetalleDestino.jsx')

const apiGraphQL = graphql.link('http://localhost:4000/graphql')

function renderizarDetalle() {
  return render(
    <MemoryRouter
      initialEntries={[{
        pathname: '/destinos/2',
        state: { nombreDestino: 'Buenos Aires' },
      }]}
    >
      <Routes>
        <Route
          path="/destinos/:id"
          element={<DetalleDestino />}
        />
      </Routes>
    </MemoryRouter>,
  )
}

test('muestra vuelos y hoteles obtenidos mediante GraphQL', async () => {
  let destinoConsultado = null

  server.use(
    apiGraphQL.query('OpcionesDestino', ({ variables }) => {
      destinoConsultado = variables.id

      return HttpResponse.json({
        data: {
          vuelos: [
            {
              id: 'V3',
              aerolinea: 'Aerolinea Demo A',
              precio: 220000,
              fechaSalida: '2027-01-15',
              fechaLlegada: '2027-01-15',
              disponible: true,
            },
          ],
          hoteles: [
            {
              id: 'H3',
              nombre: 'Hotel Centro',
              precioPorNoche: 75000,
              fechaEntrada: '2027-01-15',
              fechaSalida: '2027-01-22',
              disponible: false,
            },
          ],
        },
      })
    }),
  )

  renderizarDetalle()

  expect(
    await screen.findByRole('heading', { name: 'Aerolinea Demo A' }),
  ).toBeInTheDocument()

  expect(
    screen.getByRole('heading', { name: 'Hotel Centro' }),
  ).toBeInTheDocument()

  expect(screen.getByText(/220.000/)).toBeInTheDocument()
  expect(screen.getByText(/75.000/)).toBeInTheDocument()
  expect(screen.getAllByText('2027-01-15')).toHaveLength(3)

  expect(screen.getByText('Disponible')).toBeInTheDocument()
  expect(screen.getByText('No disponible')).toBeInTheDocument()

  expect(destinoConsultado).toBe('2')

  expect(
    screen.getByText('Opciones de viaje para Buenos Aires.'),
  ).toBeInTheDocument()
})

test('muestra mensajes cuando GraphQL devuelve listas vacias', async () => {
  server.use(
    apiGraphQL.query('OpcionesDestino', () =>
      HttpResponse.json({
        data: {
          vuelos: [],
          hoteles: [],
        },
      }),
    ),
  )

  renderizarDetalle()

  expect(
    await screen.findByText('No se encontraron vuelos para este destino.'),
  ).toBeInTheDocument()

  expect(
    screen.getByText('No se encontraron hoteles para este destino.'),
  ).toBeInTheDocument()
})

test('muestra un error cuando GraphQL devuelve errores', async () => {
  server.use(
    apiGraphQL.query('OpcionesDestino', () =>
      HttpResponse.json({
        errors: [
          { message: 'Error al consultar las opciones' },
        ],
      }),
    ),
  )

  renderizarDetalle()

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No se pudieron cargar los vuelos y hoteles.',
  )
})

test('muestra un error cuando el servidor GraphQL responde HTTP 500', async () => {
  server.use(
    apiGraphQL.query('OpcionesDestino', () =>
      HttpResponse.json(
        { error: 'Error interno' },
        { status: 500 },
      ),
    ),
  )

  renderizarDetalle()

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No se pudieron cargar los vuelos y hoteles.',
  )
})

test('actualiza las opciones al cambiar de destino', async () => {
  const idsConsultados = []

  server.use(
    apiGraphQL.query('OpcionesDestino', ({ variables }) => {
      idsConsultados.push(variables.id)

      return HttpResponse.json({
        data: {
          vuelos: [
            {
              id: 'V-' + variables.id,
              aerolinea: 'Vuelo destino ' + variables.id,
              precio: 90000,
              fechaSalida: '2027-02-10',
              fechaLlegada: '2027-02-10',
              disponible: true,
            },
          ],
          hoteles: [],
        },
      })
    }),
  )

  render(
    <MemoryRouter initialEntries={['/destinos/1']}>
      <Link to="/destinos/2">Cambiar destino</Link>
      <Routes>
        <Route
          path="/destinos/:id"
          element={<DetalleDestino />}
        />
      </Routes>
    </MemoryRouter>,
  )

  expect(
    await screen.findByRole('heading', { name: 'Vuelo destino 1' }),
  ).toBeInTheDocument()

  fireEvent.click(
    screen.getByRole('link', { name: 'Cambiar destino' }),
  )

  expect(
    await screen.findByRole('heading', { name: 'Vuelo destino 2' }),
  ).toBeInTheDocument()

  expect(
    screen.queryByRole('heading', { name: 'Vuelo destino 1' }),
  ).not.toBeInTheDocument()

  expect(idsConsultados).toContain('1')
  expect(idsConsultados).toContain('2')
})
