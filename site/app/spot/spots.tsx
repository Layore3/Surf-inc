export type Spot = {
    slug: string,
    name: string,
    region: string,
    latitude: number,
    longitude: number
};

export async function getSpots(): Promise<Array<Spot>> {
    const res = await fetch("http://localhost:3001/api/spots");
    return res.json();
}

export async function getSpot(id: string): Promise<Spot|null> {
    const res = await fetch(`http://localhost:3001/api/spots/${id}`);
    return res.json();
}