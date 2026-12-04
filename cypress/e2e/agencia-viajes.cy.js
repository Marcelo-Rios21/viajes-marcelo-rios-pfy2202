describe('Agencia de Viajes - pruebas E2E', () => {
  it('muestra los destinos y sus actividades populares', () => {
    cy.visit('/')

    cy.contains('h1', 'Destinos disponibles').should('be.visible')

    cy.get('.tarjetas-grid > li.tarjeta')
      .should('have.length', 4)

    cy.contains('.tarjeta', 'Santiago').within(() => {
      cy.contains('h2', 'Santiago').should('be.visible')
      cy.contains('Chile').should('be.visible')
      cy.contains('h3', 'Actividades populares').should('be.visible')

      cy.get('.actividades-lista > li')
        .its('length')
        .should('be.greaterThan', 0)
    })
  })

  it('permite seleccionar un destino y consultar su detalle', () => {
    cy.visit('/')

    cy.contains('.tarjeta', 'Buenos Aires')
      .find('a.enlace-boton')
      .click()

    cy.location('hash').should('eq', '#/destinos/2')

    cy.contains('h1', 'Vuelos y hoteles')
      .should('be.visible')

    cy.contains('Opciones de viaje para Buenos Aires.')
      .should('be.visible')

    cy.contains('h2', 'Vuelos').should('be.visible')
    cy.contains('h2', 'Hoteles').should('be.visible')

    cy.contains('h3', 'Hotel Centro').should('be.visible')
  })

  it('muestra precios fechas y disponibilidad de vuelos y hoteles', () => {
    cy.visit('/')

    cy.contains('.tarjeta', 'Santiago')
      .find('a.enlace-boton')
      .click()

    cy.location('hash').should('eq', '#/destinos/1')

    cy.get('.seccion-opciones').should('have.length', 2)

    cy.get('.seccion-opciones').eq(0).within(() => {
      cy.contains('h2', 'Vuelos').should('be.visible')
      cy.get('li.tarjeta').should('have.length', 2)

      cy.get('li.tarjeta').first().within(() => {
        cy.contains('dd', /85[.,]000/).should('be.visible')
        cy.contains('dd', '2027-01-15').should('be.visible')
        cy.contains(/^Disponible$/).should('be.visible')
      })

      cy.get('li.tarjeta').eq(1).within(() => {
        cy.contains(/^No disponible$/).should('be.visible')
      })
    })

    cy.get('.seccion-opciones').eq(1).within(() => {
      cy.contains('h2', 'Hoteles').should('be.visible')
      cy.get('li.tarjeta').should('have.length', 2)

      cy.get('li.tarjeta').first().within(() => {
        cy.contains('h3', 'Hotel Centro').should('be.visible')
        cy.contains('dd', /65[.,]000/).should('be.visible')
        cy.contains('dd', '2027-01-15').should('be.visible')
        cy.contains('dd', '2027-01-22').should('be.visible')
        cy.contains(/^Disponible$/).should('be.visible')
      })

      cy.get('li.tarjeta').eq(1).within(() => {
        cy.contains(/^No disponible$/).should('be.visible')
      })
    })
  })

  it('permite regresar al listado y seleccionar otro destino', () => {
    cy.visit('/')

    // Seleccionar Santiago
    cy.contains('.tarjeta', 'Santiago')
      .find('a.enlace-boton')
      .click()

    cy.location('hash').should('eq', '#/destinos/1')

    cy.contains('h1', 'Vuelos y hoteles')
      .should('be.visible')

    cy.contains('Opciones de viaje para Santiago.')
      .should('be.visible')

    cy.contains('h3', 'Hotel Centro')
      .should('be.visible')

    // Regresar al listado
    cy.contains('a.enlace-volver', 'Volver a destinos')
      .click()

    cy.location('hash').should('eq', '#/')

    cy.contains('h1', 'Destinos disponibles')
      .should('be.visible')

    cy.get('.tarjetas-grid > li.tarjeta')
      .should('have.length', 4)

    // Seleccionar Lima
    cy.contains('.tarjeta', 'Lima')
      .find('a.enlace-boton')
      .click()

    cy.location('hash').should('eq', '#/destinos/3')

    cy.contains('Opciones de viaje para Lima.')
      .should('be.visible')

    // Verificar los hoteles de Lima
    cy.get('.seccion-opciones').eq(1).within(() => {
      cy.contains('h2', 'Hoteles')
        .should('be.visible')

      cy.contains('h3', 'Hotel Centro')
        .should('be.visible')

      cy.contains('dd', /55[.,]000/)
        .should('be.visible')
    })
  })
})
