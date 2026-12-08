"use strict";

// Kobling til Supabase.
// Den offentlige nøkkelen (publishable/anon) er laget for å ligge i nettleseren.
// Det er row level security i databasen som beskytter dataene.
// Service role-nøkkelen og databasepassordet skal ALDRI inn i denne fila.
const SUPABASE_URL = "https://hrtgmiwdhdzjqtqpqcry.supabase.co";
const SUPABASE_KEY = "sb_publishable_pllbk-Wcrk6A7FuuWs1RPg_6n72At4Y";

// window.supabase kommer fra skriptet på jsDelivr. Uten nett finnes det ikke,
// og da fungerer resten av boligvelgeren, bare uten innlogging.
const db = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;