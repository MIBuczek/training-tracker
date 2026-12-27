describe('web', () => {
  beforeEach(() => cy.visit('/'));

  it('renders the mock sign-in screen', () => {
    cy.get('h1').should('be.visible').and('contain.text', 'Bardzo Ludzki Trener');
    cy.contains('h2', 'Zaloguj się').should('be.visible');
  });

  it('opens the trainee calendar from mock navigation', () => {
    cy.contains('nav button', 'Podopieczny').click();

    cy.contains('h2', 'Mój grafik').should('be.visible');
    cy.contains('h2', 'Twój miesiąc').should('be.visible');
  });
});
