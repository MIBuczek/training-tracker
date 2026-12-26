describe('web', () => {
  beforeEach(() => cy.visit('/'));

  it('renders the welcome heading', () => {
    cy.get('h1').should('be.visible').and('contain.text', 'Welcome web');
  });

  it('reveals project-specific details when expanded', () => {
    cy.contains('summary', 'View project details').click();

    cy.get('details').contains('nx show project web').should('be.visible');
  });
});
