import mongoose from 'mongoose';
import config from '../config.js';
import Spot from './SpotSchema.js';
import { getSpots, saveSpot } from '../service/SpotService.js';

mongoose.set('debug', true);
mongoose.set('strictQuery', true);

const uri = `mongodb://${config.MONGO_HOST}:${config.MONGO_PORT_EXT}/${config.MONGO_DB_NAME}`;

mongoose.connect(uri).then(() => {
    console.log("Serveur Mongoose: Connecté");
}).catch(err => {
    console.error('Serveur Mongoose ERR : ', err);
});