require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Token comes from a local .env file (HUBSPOT_ACCESS_TOKEN); never commit it.
const PRIVATE_APP_ACCESS = process.env.HUBSPOT_ACCESS_TOKEN;
const PETS_OBJECT = '2-74615882';
const PETS_URL = `https://api.hubapi.com/crm/v3/objects/${PETS_OBJECT}`;
const headers = {
    Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
    'Content-Type': 'application/json'
};

// ROUTE 1 - Homepage: list Pets in a table
app.get('/', async (req, res) => {
    try {
        const resp = await axios.get(`${PETS_URL}?properties=name,species,bio`, { headers });
        res.render('homepage', { title: 'Pets | Integrating With HubSpot I Practicum', data: resp.data.results });
    } catch (error) {
        console.error(error.response ? error.response.data : error);
        res.status(500).send('Could not load Pets from HubSpot.');
    }
});

// ROUTE 2 - Form to create a new Pet
app.get('/update-cobj', (req, res) => {
    res.render('updates', { title: 'Update Custom Object Form | Integrating With HubSpot I Practicum' });
});

// ROUTE 3 - Create the Pet in HubSpot, then redirect home
app.post('/update-cobj', async (req, res) => {
    const newPet = {
        properties: {
            name: req.body.name,
            species: req.body.species,
            bio: req.body.bio
        }
    };
    try {
        await axios.post(PETS_URL, newPet, { headers });
        res.redirect('/');
    } catch (error) {
        console.error(error.response ? error.response.data : error);
        res.status(500).send('Could not create the Pet in HubSpot.');
    }
});

// * Localhost
app.listen(3000, () => console.log('Listening on http://localhost:3000'));
