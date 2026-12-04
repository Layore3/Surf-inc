import Spot, { FullSpot } from "../db/SpotSchema.js"

export const getSpots = async (): Promise<Array<FullSpot>> => {
    return await Spot.find().exec();
}

export const getSpot = async (
    slug: String
): Promise<FullSpot|null> => {
    return await Spot.findOne({slug: slug}).exec();
}

export const saveSpot = async (
    spot: FullSpot
) => {
    await Spot.insertOne(spot);
}