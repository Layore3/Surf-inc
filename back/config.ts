import { config as dotenv } from 'dotenv';

dotenv({ 
    path: '.env', 
    debug: false
});

export default process.env;