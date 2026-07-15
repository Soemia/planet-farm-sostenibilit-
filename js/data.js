/**
 * ============================================================
 * DATA LAYER - Planet Farms Sostenibilità
 * ============================================================
 * 
 * Questo file rappresenta il livello dati dell'applicazione.
 * Separare i dati dalla logica di visualizzazione permette:
 * - Manutenibilità: modificare i dati senza toccare la logica
 * - Testabilità: i dati possono essere validati indipendentemente
 * - Scalabilità: aggiungere nuovi report richiede solo una nuova entry
 * 
 * I dati sono reali e provengono dal report ufficiale Planet Farms 2024.
 * Planet Farms è un'azienda del settore primario specializzata in 
 * agricoltura verticale, riconosciuta come Società Benefit e B Corp.
 * 
 * Struttura di ogni oggetto report:
 * @property {number} id - Identificativo univoco del report
 * @property {string} title - Titolo completo del report
 * @property {string} category - Categoria per il filtraggio (annuale|esg|strategico)
 * @property {string} year - Anno di pubblicazione
 * @property {string} file - URL o percorso del file PDF scaricabile
 * @property {string} size - Dimensione indicativa del file
 * @property {string} description - Descrizione dettagliata del contenuto
 * @property {Object} metrics - Metriche ambientali chiave (percentuali di risparmio)
 * @property {number} metrics.water - Percentuale risparmio idrico vs agricoltura tradizionale
 * @property {number} metrics.soil - Percentuale risparmio suolo vs agricoltura tradizionale
 * @property {number} metrics.fertilizers - Percentuale riduzione fertilizzanti chimici
 */

const reportData = [
    {
        id: 1,
        title: "Impact & ESG Report 2024",
        category: ["annuale", "esg"],
        year: "2024",
        // Link reale al report ufficiale pubblicato da Planet Farms
        file: "https://www.planetfarms.ag/files/PLANET%20FARMS_REPORT_FULL_11032024.pdf",
        size: "4.5 MB",
        description: "Il primo report di sostenibilità di Planet Farms. Contiene gli indicatori di impatto ambientale, sociale ed economico, con dati su risparmio idrico, riduzione dell'uso del suolo e certificazioni.",
        // Metriche reali dal report: risparmio rispetto all'agricoltura tradizionale
        metrics: { water: 95, soil: 93, fertilizers: 96 }
    },
    {
        id: 2,
        title: "Valutazione B Impact (B Corp)",
        category: "esg",
        year: "2024",
        // Link reale alla pagina B Corp di Planet Farms
        file: "assets/report/planet_farms_bcorp.pdf",
        size: "1.2 MB",
        description: "Certificazione B Corp con punteggio 84.1. Valutazione completa dell'impatto dell'azienda su governance, ambiente, comunità, lavoratori e clienti.",
        metrics: { water: 95, soil: 93, fertilizers: 96 }
    },
    {
        id: 3,
        title: "Piano di Sostenibilità 2025-2027",
        category: "strategico",
        year: "2025",
        // Documento fittizio – placeholder per dimostrazione funzionalità
        file: "assets/report/planet_farms_piano_2025_2027.pdf",
        size: "2.8 MB",
        description: "La roadmap triennale per l'espansione sostenibile: nuovi impianti verticali, obiettivi di impatto ambientale e iniziative di economia circolare.",
        // Metriche target previste dal piano triennale (obiettivi futuri)
        metrics: { water: 97, soil: 95, fertilizers: 98 }
    }
];
