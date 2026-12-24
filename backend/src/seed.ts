import mongoose from 'mongoose';
import { MONGODB_URI } from './config';
import { CategoriaModel } from './api/models/categoria.model';

const categorie = ['Ferie', 'Permesso', 'Malattia', 'Congedo'];

// Si può rieseguire: le categorie già presenti non vengono toccate
async function seed() {
    await mongoose.connect(MONGODB_URI);
    for (const descrizione of categorie) {
        await CategoriaModel.updateOne({ descrizione }, { $setOnInsert: { descrizione } }, { upsert: true });
    }
    console.log(`Categorie disponibili: ${await CategoriaModel.countDocuments()}`);
    await mongoose.disconnect();
}

seed().catch(err => {
    console.error(err);
    process.exit(1);
});
