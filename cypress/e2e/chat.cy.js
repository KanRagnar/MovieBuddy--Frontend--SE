const currentUser = {
  id: 1,
  userId: 'sampleuser',
  name: 'Alex',
  matchedUsers: []
};

const matchedUser = { ...currentUser, matchedUsers: [2] };
const matchedBuddy = {
  id: 2,
  userId: 'eleni_k',
  name: 'Eleni K.',
  matchedUsers: [1]
};
const unmatchedUser = {
  id: 3,
  userId: 'unmatched',
  name: 'Unmatched User',
  matchedUsers: []
};

const apiResponse = (data, statusCode = 200) => ({
  statusCode,
  body: { success: true, data, error: null, message: 'ok' }
});

const setSession = (win) => {
  setStoredSession(win, currentUser);
};

const setStoredSession = (win, user) => {
  win.localStorage.setItem('moviebuddy_user', JSON.stringify(user));
  win.localStorage.setItem('moviebuddy_token', 'test-session-token');
};

const stubChatData = (historyResponse = apiResponse([]), sessionUser = currentUser) => {
  cy.intercept('GET', '**/user/1', apiResponse(sessionUser)).as('currentUser');
  cy.intercept('GET', '**/user', apiResponse([matchedUser, matchedBuddy, unmatchedUser])).as('users');
  cy.intercept('GET', '**/user/sampleuser/text', historyResponse).as('history');
  cy.visit('/messages', { onBeforeLoad: (win) => setStoredSession(win, sessionUser) });
};

describe('Match-to-chat flow', () => {
  it('opens chat after a confirmed match and sends a token-authenticated message', () => {
    let matchConfirmed = false;
    const sentMessage = {
      id: 11,
      sender: 'sampleuser',
      receiver: 'eleni_k',
      script: 'Want to watch a movie?',
      date: '2026-12-08'
    };

    cy.intercept('GET', '**/user/1', (req) => {
      req.reply(apiResponse(matchConfirmed ? matchedUser : currentUser));
    }).as('currentUser');
    cy.intercept('GET', '**/user', (req) => {
      req.reply(apiResponse([matchConfirmed ? matchedUser : currentUser, matchedBuddy]));
    }).as('users');
    cy.intercept('POST', '**/user/1/swipe', (req) => {
      expect(req.headers.authorization).to.equal('Bearer test-session-token');
      expect(req.body).to.deep.equal({ targetUserId: 2, direction: 'right' });
      matchConfirmed = true;
      req.reply(apiResponse({ matched: true }));
    }).as('swipe');
    cy.intercept('GET', '**/user/sampleuser/text', apiResponse([])).as('history');
    cy.intercept('POST', '**/text', (req) => {
      expect(req.headers.authorization).to.equal('Bearer test-session-token');
      expect(req.body).to.deep.equal({
        receiver: 'eleni_k',
        script: 'Want to watch a movie?'
      });
      req.reply(apiResponse(sentMessage, 201));
    }).as('sendMessage');

    cy.visit('/swipe', { onBeforeLoad: setSession });
    cy.get('button[aria-label="Like profile"]').click();
    cy.wait('@swipe').its('response.body.data.matched').should('eq', true);
    cy.contains("It's a Match with Eleni K.! You can now chat.").should('be.visible');
    cy.contains('No more profiles right now').should('be.visible');

    cy.contains('Messages').click();
    cy.wait('@history').then(({ request }) => {
      expect(request.url).to.match(/\/user\/sampleuser\/text$/);
      expect(request.headers.authorization).to.equal('Bearer test-session-token');
    });
    cy.contains('Eleni K.').click();
    cy.get('input[placeholder="Send a message..."]').type('Want to watch a movie?{enter}');
    cy.wait('@sendMessage');
    cy.contains('Want to watch a movie?').should('be.visible');
  });

  it('shows newly confirmed matches and only their conversation history', () => {
    stubChatData(apiResponse([
      {
        id: 1,
        sender: 'sampleuser',
        receiver: 'eleni_k',
        script: 'Matched conversation',
        date: '2026-12-08'
      },
      {
        id: 2,
        sender: 'sampleuser',
        receiver: 'unmatched',
        script: 'Unrelated conversation',
        date: '2026-12-08'
      }
    ]));

    cy.wait(['@users', '@history']);
    cy.contains('Eleni K.').should('be.visible');
    cy.contains('Unmatched User').should('not.exist');
    cy.contains('Eleni K.').click();
    cy.contains('Matched conversation').should('be.visible');
    cy.contains('Unrelated conversation').should('not.exist');
  });

  it('shows a visible error when sending is rejected with 403', () => {
    stubChatData();
    cy.intercept('POST', '**/text', {
      statusCode: 403,
      body: {
        success: false,
        data: null,
        error: 'Messages can only be sent between matched users',
        message: 'Operation failed'
      }
    }).as('forbiddenMessage');

    cy.wait(['@users', '@history']);
    cy.contains('Eleni K.').click();
    cy.get('input[placeholder="Send a message..."]').type('Hello{enter}');
    cy.wait('@forbiddenMessage');
    cy.get('[role="alert"]')
      .should('be.visible')
      .and('contain', 'Messages can only be sent between matched users');
  });

  it('shows a visible history error when the API rejects access with 403', () => {
    stubChatData({
      statusCode: 403,
      body: {
        success: false,
        data: null,
        error: 'You are not authorized to access this resource',
        message: 'Operation failed'
      }
    });

    cy.wait('@history');
    cy.get('.empty-state[role="alert"]')
      .should('be.visible')
      .and('contain', 'You are not authorized to access this resource');
  });

  it('clears an expired session and explains the 401 on the login screen', () => {
    cy.intercept('GET', '**/user/1', apiResponse(currentUser));
    cy.intercept('GET', '**/user', apiResponse([currentUser, matchedBuddy]));
    cy.intercept('GET', '**/user/sampleuser/text', {
      statusCode: 401,
      body: {
        success: false,
        data: null,
        error: 'Invalid or expired authentication token',
        message: 'Authentication required'
      }
    }).as('expiredHistory');

    cy.visit('/messages', { onBeforeLoad: setSession });
    cy.wait('@expiredHistory');
    cy.location('pathname').should('eq', '/login');
    cy.contains('Your session expired. Please log in again.').should('be.visible');
    cy.window().its('localStorage').invoke('getItem', 'moviebuddy_token').should('be.null');
  });
});
