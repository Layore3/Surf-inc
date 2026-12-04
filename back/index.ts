import './db/database.js'
import express, { type Response, type Request, Express } from 'express';
import { getSpot, getSpots, saveSpot } from './service/SpotService.js';
import cors from "cors";

var app: Express = express();

app.use(cors());
app.use(express.json());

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

app.get('/api/spots/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    res.json(await getSpot(id));
});

app.listen(3001);
console.log("API lancée");