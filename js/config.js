// js/config.js — Configuración de Supabase (solo clave anónima pública)
// La ANON KEY es pública por diseño: Supabase la protege mediante Row Level Security (RLS).
// NUNCA incluir la Service Role Key en el frontend.

const SUPABASE_URL      = "https://chbucvnsdnyimkyhfhdn.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNoYnVjdm5zZG55aW1reWhmaGRuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1NDY1MzEsImV4cCI6MjA5OTEyMjUzMX0.-p_LLzUIYKTAT2dr-caaGkwPHHBohpcLITyFHZ8JNTI";

if (typeof supabase === 'undefined') {
    console.error("SDK de Supabase no cargado. Verifica tu conexión a internet.");
} else {
    window.supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
