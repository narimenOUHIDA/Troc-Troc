
import { PostalCode } from "../models/index.js";

async function importPostalCodes() {
    //utilisé pour construit l'adresse de l'API pour récupérer les communes du département 69, le Rhône.
    const department = "69";

    //Appeler l'API Géo
    const url = new URL(
        `https://geo.api.gouv.fr/departements/${department}/communes`
    );

    // Appel uniquement les informations nécessaires pour ma table 
    url.searchParams.set("fields", "nom,codesPostaux,centre");
    url.searchParams.set("format", "geojson");
    url.searchParams.set("geometry", "centre");

    // Récupérer les données
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Erreur API Géo : ${response.status}`);
    }

    const data = await response.json();

    let created = 0;
    let skipped = 0;

    // Chaque feature représente une commune dans la réponse GeoJSON.
    for (const feature of data.features) {
        const city = feature.properties.nom;
        const codesPostaux = feature.properties.codesPostaux;
        const coordinates = feature.geometry?.coordinates;

        if (!coordinates || !Array.isArray(codesPostaux)) {
            continue;
        }

        //On récupère son nom, ses codes postaux et ses coordonnées.
        const [longitude, latitude] = coordinates;

        for (const postalCode of codesPostaux) {
            //Vérifier les doublons
            const existing = await PostalCode.findOne({
                where: { postalCode }
            });

            if (existing) {
                skipped++;
                continue;
            }
            //Enregistrer dans PostgreSQL
            await PostalCode.create({
                postalCode,
                city,
                latitude,
                longitude
            });

            created++;
        }
    }

    console.log(`Codes postaux créés : ${created}`);
    console.log(`Codes postaux déjà présents : ${skipped}`);
}

importPostalCodes()
    .then(() => {
        console.log("Import terminé.");
        process.exit(0);
    })
    .catch((error) => {
        console.error("Erreur pendant l'import :", error);
        process.exit(1);
    });
