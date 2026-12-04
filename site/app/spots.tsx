export type Spot = {
    name: String,
    region: String,
    latitude: Number,
    longitude: Number
};

async function getSpots(): Promise<Array<Spot>> {
    const res = await fetch("http://127.0.0.1:3001/api/spots");
    return res.json();
}