import mongoose from "mongoose";

export type FullSpot = {
    slug: String,
    name: String,
    region: String,
    latitude: Number,
    longitude: Number,
    swellOtterId: String
};

const SpotSchema = new mongoose.Schema<FullSpot>({
    slug: String,
    name: String,
    region: String,
    latitude: Number,
    longitude: Number,
    swellOtterId: String
});

[SpotSchema].forEach(schema => {
    schema.set('toJSON', {
        virtuals: true,
        versionKey: false,
        flattenMaps: true,
        getters: false,
        transform: (_doc, ret) => {
            return ret;
        }
    });
})

const Spot = mongoose.model('Spot', SpotSchema);

export default Spot;