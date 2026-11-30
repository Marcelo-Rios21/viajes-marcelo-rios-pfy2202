import { test, expect } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import EstadoDisponibilidad from './EstadoDisponibilidad.jsx'

test('muestra Disponible cuando existe disponibilidad', () => {
  render(<EstadoDisponibilidad disponible={true} />)

  const estado = screen.getByText('Disponible')

  expect(estado).toBeInTheDocument()
  expect(estado).toHaveClass('estado-disponible')
})

test('muestra No disponible cuando no existe disponibilidad', () => {
  render(<EstadoDisponibilidad disponible={false} />)

  const estado = screen.getByText('No disponible')

  expect(estado).toBeInTheDocument()
  expect(estado).toHaveClass('estado-no-disponible')
})