/**
 * ============================================================
 * CONTROLLER / LOGIC LAYER - Planet Farms Sostenibilità
 * ============================================================
 * 
 * Questo file gestisce tutta la logica dell'applicazione:
 * - Rendering dinamico delle card report (data-driven)
 * - Sistema di filtraggio per categoria
 * - Animazioni con Intersection Observer API
 * - Persistenza download con localStorage
 * - Gestione menu hamburger mobile
 * 
 * L'approccio data-driven (generazione DOM da dati) permette di:
 * - Separare dati e presentazione (principio MVC)
 * - Aggiornare il contenuto senza modificare l'HTML
 * - Filtrare e manipolare i dati prima del rendering
 * 
 * Scelta tecnica: Intersection Observer vs evento scroll
 * L'Intersection Observer è preferito perché:
 * - Non blocca il main thread (è asincrono)
 * - Non richiede throttling/debouncing manuale
 * - È più performante su pagine con molti elementi osservati
 */

// I dati sono caricati da data.js (incluso prima di questo script nell'HTML)

// ============================================================
// INIZIALIZZAZIONE - Punto di ingresso dell'applicazione
// ============================================================

/**
 * DOMContentLoaded garantisce che tutto il DOM sia pronto
 * prima di manipolarlo. Usiamo questo evento anziché 'load'
 * perché non necessitiamo che immagini/risorse esterne siano cariche.
 */
document.addEventListener('DOMContentLoaded', () => {
    inizializzaApp();
});

/**
 * Funzione principale di inizializzazione.
 * Orchestrazione modulare: ogni sotto-sistema viene attivato separatamente
 * per facilitare il debug e la manutenzione.
 */
function inizializzaApp() {
    renderReports('all');
    inizializzaFiltri();
    inizializzaIntersectionObserver();
    inizializzaMenuHamburger();
    aggiornaContatoreTotale();
    inizializzaSmoothScroll();
}

// ============================================================
// RENDERING DINAMICO DEI REPORT
// ============================================================

/**
 * Genera dinamicamente le card dei report nel DOM.
 * Approccio data-driven: il markup è costruito a partire dall'array reportData.
 * 
 * @param {string} filter - Categoria di filtro ('all'|'annuale'|'esg'|'strategico')
 * 
 * Vantaggi del template literal per il markup:
 * - Leggibilità superiore rispetto a createElement multipli
 * - Interpolazione diretta delle variabili
 * - Facilità di manutenzione della struttura HTML
 */
function renderReports(filter = 'all') {
    const reportGrid = document.getElementById('reportGrid');
    
    // Filtraggio dei dati: se 'all', mostra tutto; altrimenti filtra per categoria
    // Supporta sia category come stringa che come array di categorie
    const reportFiltrati = filter === 'all' 
        ? reportData 
        : reportData.filter(report => {
            if (Array.isArray(report.category)) {
                return report.category.includes(filter);
            }
            return report.category === filter;
        });
    
    // Generazione del markup HTML tramite map + template literals
    const markup = reportFiltrati.map(report => creaCardReport(report)).join('');
    
    // Iniezione nel DOM con innerHTML (sicuro perché i dati sono controllati da noi)
    reportGrid.innerHTML = markup;
    
    // Dopo il rendering, osserviamo le nuove card per le animazioni
    osservaElementi('.report-card');
}

/**
 * Crea il markup HTML di una singola card report.
 * Separato da renderReports per il principio di Single Responsibility.
 * 
 * @param {Object} report - Oggetto report da data.js
 * @returns {string} Markup HTML della card
 */
function creaCardReport(report) {
    // Recupero conteggio download da localStorage per mostrare badge
    const downloads = ottieniDownloads();
    const countPerReport = downloads[report.id] || 0;
    
    // Mappatura categoria -> etichetta leggibile per l'utente
    const categoriaLabel = {
        'annuale': 'Annuale',
        'esg': 'ESG',
        'strategico': 'Strategico'
    };

    // Supporto categorie multiple: genera un badge per ciascuna
    const categorie = Array.isArray(report.category) ? report.category : [report.category];
    const badgesHtml = categorie.map(c => 
        `<span class="report-card__category report-card__category--${c}">${categoriaLabel[c] || c}</span>`
    ).join(' ');

    return `
        <article class="report-card" data-category="${Array.isArray(report.category) ? report.category.join(',') : report.category}" aria-label="Report: ${report.title}">
            <div class="report-card__header">
                <span class="report-card__year">${report.year}</span>
                ${badgesHtml}
            </div>
            <h3 class="report-card__title">${report.title}</h3>
            <p class="report-card__description">${report.description}</p>
            
            <!-- Mini-metriche: visualizzazione compatta dei dati ambientali -->
            <div class="report-card__metrics" aria-label="Metriche ambientali">
                <div class="metric">
                    <i class="fas fa-tint" aria-hidden="true"></i>
                    <span class="metric__value">${report.metrics.water}%</span>
                    <span class="metric__label">Acqua</span>
                </div>
                <div class="metric">
                    <i class="fas fa-mountain" aria-hidden="true"></i>
                    <span class="metric__value">${report.metrics.soil}%</span>
                    <span class="metric__label">Suolo</span>
                </div>
                <div class="metric">
                    <i class="fas fa-leaf" aria-hidden="true"></i>
                    <span class="metric__value">${report.metrics.fertilizers}%</span>
                    <span class="metric__label">Fertilizzanti</span>
                </div>
            </div>
            
            <!-- Footer card con dimensione file e pulsante download -->
            <div class="report-card__footer">
                <span class="report-card__size">
                    <i class="fas fa-file-pdf" aria-hidden="true"></i> ${report.size}
                </span>
                ${countPerReport > 0 ? `<span class="report-card__badge" aria-label="Scaricato ${countPerReport} volte">${countPerReport}</span>` : ''}
                <a href="${report.file}" 
                   target="_blank" 
                   rel="noopener noreferrer"
                   class="btn btn--download btn-download" 
                   data-id="${report.id}"
                   aria-label="Scarica ${report.title}">
                    <i class="fas fa-download" aria-hidden="true"></i> Scarica
                </a>
            </div>
        </article>
    `;
}

// ============================================================
// SISTEMA DI FILTRAGGIO
// ============================================================

/**
 * Inizializza i listener sui pulsanti filtro.
 * Usa event delegation sul contenitore dei filtri per efficienza:
 * un singolo listener gestisce tutti i pulsanti invece di uno per ciascuno.
 */
function inizializzaFiltri() {
    const filtri = document.querySelectorAll('.filter-btn');
    
    filtri.forEach(btn => {
        btn.addEventListener('click', () => {
            // Rimuovo la classe 'active' da tutti i pulsanti
            filtri.forEach(b => b.classList.remove('active'));
            // Aggiungo 'active' solo al pulsante cliccato
            btn.classList.add('active');
            
            // Richiamo il rendering con il filtro selezionato
            const filtro = btn.dataset.filter;
            renderReports(filtro);
        });
    });
}

// ============================================================
// INTERSECTION OBSERVER - Animazioni al caricamento/scroll
// ============================================================

/**
 * Configura l'Intersection Observer per le animazioni di ingresso.
 * 
 * Perché Intersection Observer e non scroll event:
 * - L'evento scroll si attiva ad ogni pixel di scrolling (molto frequente)
 * - Richiederebbe throttling/debouncing manuale per le performance
 * - Intersection Observer è nativo, asincrono e ottimizzato dal browser
 * - Supporta threshold multiple per effetti graduali
 * 
 * Funzionamento: quando un elemento entra nella viewport (threshold 0.1),
 * gli viene aggiunta la classe .visible che attiva le transizioni CSS.
 */
function inizializzaIntersectionObserver() {
    // Osservo sia le card attività (statiche) che le card report (dinamiche)
    osservaElementi('.card');
    osservaElementi('.report-card');
}

/**
 * Crea un observer e lo applica a tutti gli elementi che matchano il selettore.
 * 
 * @param {string} selettore - Selettore CSS degli elementi da osservare
 * 
 * Configurazione:
 * - threshold: 0.1 = l'elemento è considerato visibile quando il 10% è in viewport
 * - rootMargin: '0px 0px -50px 0px' = attiva l'animazione 50px prima del bordo inferiore
 */
function osservaElementi(selettore) {
    const elementi = document.querySelectorAll(selettore);
    
    if (elementi.length === 0) return;
    
    const opzioni = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Aggiungo classe .visible per attivare la transizione CSS
                entry.target.classList.add('visible');
                // Smetto di osservare l'elemento dopo l'animazione (performance)
                observer.unobserve(entry.target);
            }
        });
    }, opzioni);
    
    elementi.forEach(el => observer.observe(el));
}

// ============================================================
// LOCALSTORAGE - Persistenza contatore download
// ============================================================

/**
 * Gestisce il tracciamento dei download con localStorage.
 * 
 * Perché localStorage:
 * - Persiste i dati anche dopo la chiusura del browser
 * - Non richiede un backend per un semplice contatore
 * - Limite di ~5MB, più che sufficiente per questo uso
 * - API sincrona e semplice da usare
 * 
 * Struttura dati in localStorage:
 * Chiave: 'planetfarms_downloads'
 * Valore: JSON stringificato es. {"1": 5, "2": 3, "3": 1}
 */

/**
 * Recupera l'oggetto download dal localStorage.
 * Gestisce il caso di primo accesso (localStorage vuoto).
 * 
 * @returns {Object} Oggetto con id report come chiavi e conteggio come valori
 */
function ottieniDownloads() {
    try {
        const dati = localStorage.getItem('planetfarms_downloads');
        return dati ? JSON.parse(dati) : {};
    } catch (errore) {
        // Gestione errore: localStorage potrebbe essere disabilitato o pieno
        console.warn('Impossibile leggere localStorage:', errore);
        return {};
    }
}

/**
 * Incrementa il contatore download per un report specifico.
 * Salva il nuovo conteggio in localStorage.
 * 
 * @param {number|string} reportId - ID del report scaricato
 */
function registraDownload(reportId) {
    try {
        const downloads = ottieniDownloads();
        // Incremento il contatore per il report specifico
        downloads[reportId] = (downloads[reportId] || 0) + 1;
        localStorage.setItem('planetfarms_downloads', JSON.stringify(downloads));
        
        // Log informativo per debugging
        console.log(`📥 Download registrato per report ID ${reportId}. Totale: ${downloads[reportId]}`);
        
        // Aggiorno l'interfaccia
        aggiornaContatoreTotale();
        // Re-render per aggiornare i badge sulle card
        const filtroAttivo = document.querySelector('.filter-btn.active');
        const filtro = filtroAttivo ? filtroAttivo.dataset.filter : 'all';
        renderReports(filtro);
    } catch (errore) {
        console.warn('Impossibile salvare in localStorage:', errore);
    }
}

/**
 * Calcola e visualizza il totale dei download nella sezione report.
 * Somma tutti i valori dell'oggetto downloads.
 */
function aggiornaContatoreTotale() {
    const downloads = ottieniDownloads();
    const totale = Object.values(downloads).reduce((acc, val) => acc + val, 0);
    const contatore = document.getElementById('totalDownloads');
    if (contatore) {
        contatore.textContent = totale;
    }
}

/**
 * Event delegation per i pulsanti download.
 * Uso la delegazione perché le card sono generate dinamicamente:
 * non posso aggiungere listener a elementi che non esistono ancora.
 * Ascolto i click sul documento e verifico se il target è un btn-download.
 */
document.addEventListener('click', (evento) => {
    const btnDownload = evento.target.closest('.btn-download');
    if (btnDownload) {
        const reportId = btnDownload.dataset.id;
        if (reportId) {
            registraDownload(reportId);
        }
    }
});

// ============================================================
// MENU HAMBURGER - Navigazione mobile
// ============================================================

/**
 * Gestisce l'apertura/chiusura del menu mobile.
 * 
 * Accessibilità:
 * - Aggiorna aria-expanded per comunicare lo stato agli screen reader
 * - La classe 'open' controlla la visibilità via CSS
 * - Il menu si chiude automaticamente al click su un link (UX)
 */
function inizializzaMenuHamburger() {
    const hamburger = document.getElementById('hamburgerBtn');
    const nav = document.getElementById('mainNav');
    
    if (!hamburger || !nav) return;
    
    hamburger.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        // Aggiorno l'attributo ARIA per gli screen reader
        hamburger.setAttribute('aria-expanded', isOpen.toString());
        // Aggiorno l'etichetta del pulsante in base allo stato
        hamburger.setAttribute('aria-label', 
            isOpen ? 'Chiudi menu di navigazione' : 'Apri menu di navigazione'
        );
    });
    
    // Chiudo il menu quando l'utente clicca un link di navigazione
    // Migliora la UX su mobile evitando che il menu rimanga aperto
    const navLinks = nav.querySelectorAll('.header__nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('open');
            hamburger.setAttribute('aria-expanded', 'false');
            hamburger.setAttribute('aria-label', 'Apri menu di navigazione');
        });
    });
}

// ============================================================
// SMOOTH SCROLL - Scorrimento fluido verso le sezioni
// ============================================================

/**
 * Implementa lo smooth scroll per i link di ancoraggio.
 * Calcola l'offset considerando l'header fisso (70px).
 * 
 * Perché non usare scroll-behavior: smooth in CSS:
 * - Necessità di calcolare l'offset dell'header fisso
 * - Maggiore controllo sul comportamento cross-browser
 * - Possibilità di aggiungere logica custom (es. chiudere menu)
 */
function inizializzaSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (evento) => {
            const targetId = link.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                evento.preventDefault();
                // Offset di 80px per compensare l'header fisso
                const offsetTop = targetElement.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}
