import mongoose from 'mongoose';
import config from '../config.js';
import Spot from './SpotSchema.js';
import { getSpots, saveSpot } from '../service/SpotService.js';

mongoose.set('debug', true);
mongoose.set('strictQuery', true);

const uri = `mongodb://${config.MONGO_HOST}:${config.MONGO_PORT_EXT}/${config.MONGO_DB_NAME}`;

mongoose.connect(uri).then(() => {
    console.log("Serveur Mongoose: Connecté");

    const s = {
        slug: "fistral",
        name: "Fistral",
        region: "Cornouailles",
        latitude: 50.42,
        longitude: -5.13,
        swellOtterId: "fistral"
    };

    saveSpot(s);

    getSpots().then(spots => {
        spots.forEach(s => console.log(s));
    })

}).catch(err => {
    console.error('Serveur Mongoose ERR : ', err);
});