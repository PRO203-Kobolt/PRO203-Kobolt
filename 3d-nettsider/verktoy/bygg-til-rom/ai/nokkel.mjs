// Leser API-nøkkelen fra filen du peker på med LUMENON_ENV. Nøkkelen ligger aldri her, og skrives aldri ut.
const fil = process.env.LUMENON_ENV;
if (!fil) { console.error('Sett LUMENON_ENV til .env-filen med LUMENON_API_KEY først. Se README.md.'); process.exit(1); }
process.loadEnvFile(fil);
if (!process.env.LUMENON_API_KEY) { console.error('Fant ikke LUMENON_API_KEY i filen.'); process.exit(1); }
