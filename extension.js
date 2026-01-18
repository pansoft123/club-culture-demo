module.exports = {
    name: 'ClubCulture',
    publisher: 'Sample',
    cards: [{
        type: 'ClubCultureCard',
        source: './src/cards/ClubCultureCard',
        title: 'ClubCulture Card',
        displayCardType: 'ClubCulture Card',
        description: 'Events clubs card',
        configuration: {
        server: [
          {
            key: "ethosApiKey",
            label: "Ethos API Key",
            type: "password",
            require: true,
          },
        ],
      },
        pageRoute: {
            route: '/',
            excludeClickSelectors: ['a']
        }
    }],
    page: {
        source: './src/page/router.jsx'
    }
};