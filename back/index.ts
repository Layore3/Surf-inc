import './db/database.js'
import express, { type Response, type Request, Express } from 'express';
import { getSpots, saveSpot } from './service/SpotService.js';

var app: Express = express();

app.get('/api/spots', async (req: Request, res: Response) => {
    res.json(await getSpots());
});

app.get('/init', (req: Request, res: Response) => {
    var datas = [
        {
            "slug": "fistral",
            "name": "Fistral",
            "region": "Cornouailles",
            "latitude": 50.42,
            "longitude": -5.13,
            "swellOtterId": "fistral"
        },
        {
            "slug": "croyde",
            "name": "Croyde",
            "region": "Devon",
            "latitude": 51.13,
            "longitude": -4.27,
            "swellOtterId": "croyde"
        },
        {
            "slug": "thurso-east",
            "name": "Thurso East",
            "region": "Écosse",
            "latitude": 58.62,
            "longitude": -3.5,
            "swellOtterId": "thurso"
        }
    ]

    datas.forEach(saveSpot);
});

app.listen(3001);
console.log("API lancée");