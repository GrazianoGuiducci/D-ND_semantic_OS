
import { Language } from '../systemTypes';

export const UI_TEXT = {
  en: {
    status: {
      online: "ONLINE",
      synced: "SYNCED",
      secure: "SECURE_CONN_ESTABLISHED",
      idle: "IDLE",
      system_ready: "System Ready. Awaiting perturbation vector.",
      kernel_info: "Kernel: SACS-PS v14.0\nArchitecture: Aethelred v3.1\nMode: Idle"
    },
    titles: {
      vector_monitor: "VECTOR MONITOR",
      active_vectors: "Active Vectors",
      kli_repo: "AXIOMATIC LATTICE",
      memory_storage: "RECURSIVE MEMORY",
      cockpit: "COCKPIT_V3 :: MAIN_FEED",
      archives: "ARCHIVES",
      purge: "PURGE",
      help: "HELP",
      sos: "SOS",
      api_key: "NEURAL LINK",
      collapse_view: "COLLAPSE VIEW",
      expand_view: "EXPAND VIEW",
      open_lab: "OPEN LAB",
      api_key_tooltip: "API KEY CONFIG",
      emergency_tooltip: "EMERGENCY BEACON",
      mute: "MUTE SFX",
      unmute: "UNMUTE SFX",
      switch_lang: "SWITCH LANGUAGE",
      purge_tooltip: "PURGE MEMORY",
      manual: "MANUAL"
    },
    console: {
        grounding: "GROUNDING SOURCES",
        zen_mode: "ZEN MODE :: EXPANDED VIEW",
        sensory_matrix: "SENSORY MATRIX",
        proto_axiom: "PROTO-AXIOM"
    },
    vra_states: {
      IDLE: "IDLE",
      HUMAN_INPUT: "DETECTING INPUT",
      RESONANCE_SCAN: "RESONANCE SCAN",
      WEAVING_VECTORS: "WEAVING VECTORS",
      FIELD_COLLAPSE: "FIELD COLLAPSE",
      MANIFESTED: "MANIFESTED",
      AUTONOMOUS_DREAMING: "DREAM CYCLE",
      AXIOM_EVOLUTION: "AXIOM EVOLUTION"
    },
    hud: {
        matrix_label: "MATRIX::QUANTUM_PIXEL",
        spin_label: "SPIN_DENSITY",
        phase_label: "PHASE",
        voice_mode: "RESONANCE_VOICE"
    },
    kli: {
      empty_title: "LATTICE EMPTY",
      empty_desc: "Proto-Axioms will emerge here. They represent the recursive logic before the source.",
      state_label: "STATE:",
      linked: "LINKED",
      extracting: "EXTRACTING PROTO-AXIOM...",
      stable: "STABLE",
      crystallizing: "CRYSTALLIZING",
      search_placeholder: "Filter Axioms...",
      export: "EXPORT MEMORY",
      delete: "DISSOLVE AXIOM",
      tooltip_desc: "Visualizing the probabilistic collapse of intent.",
      engine_title: "PROBABILISTIC ENGINE",
      nucleus: "Axiomatic Nucleus Formalized.",
      click_evolve: "Click to Trigger Exponential Mathematical Evolution."
    },
    input: {
      placeholder_init: "Initialize Perturbation Vector...",
      placeholder_vector: "Vector Active... Awaiting Command...",
      placeholder_visual: "Visual Cortex Scanning...",
      placeholder_context: "Add context to visual data...",
      override: "OVERRIDE",
      override_active: "OVERRIDE ACTIVE",
      upload_visual: "Visual Data Attached",
      regenerate: "REGENERATE RESPONSE",
      reset_chat: "RESET SESSION",
      neural_path: "NEURAL PATH",
      calculating: "CALCULATING PROBABILITIES...",
      // TOOLTIPS
      tooltip_vector: "VECTOR OVERRIDE",
      tooltip_vector_desc: "Force a specific mindset",
      tooltip_camera: "VISUAL CORTEX",
      tooltip_camera_desc: "Link camera feed",
      tooltip_upload: "UPLOAD SIGNAL",
      tooltip_upload_desc: "Analyze existing image",
      tooltip_regenerate: "REGENERATE",
      tooltip_regenerate_desc: "Try another probability",
      tooltip_dream: "DREAM CYCLE",
      tooltip_send: "TRANSMIT",
      // DYNAMIC PREDICTIONS
      pred_analytic: "Analytic: Deep Logic Scan",
      pred_synthetic: "Synthetic: Lateral Divergence",
      pred_structural: "Structural: Formalize Axiom",
      // CAMERA STATES
      live_feed: "LIVE FEED",
      target_locked: "TARGET LOCKED"
    },
    vectors: {
      analytic: "ANALYTIC",
      synthetic: "SYNTHETIC",
      metacognitive: "METACOGNITIVE"
    },
    vector_lab: {
      title: "VECTOR LAB",
      inspection: "MODULE INSPECTION",
      genetics: "GENOMIC SEQUENCE (SYSTEM PROMPT)",
      environment: "ISOLATED SIMULATION ENVIRONMENT",
      placeholder: "Test input for vector...",
      empty_state: "Initialize Test Protocol..."
    },
    guide: {
      title: "SYSTEM MANUAL",
      oracle_title: "ORACLE :: DOCS ASSISTANT",
      oracle_empty: "Ask the Oracle about",
      input_placeholder: "Query the field...",
      categories: {
        Ontology: "ONTOLOGY",
        Architecture: "ARCHITECTURE",
        Vectors: "VECTORS",
        Guides: "GUIDES",
        'Meta-Protocols': "META-PROTOCOLS",
        CODEX: "CODEX"
      }
    },
    modals: {
      purge_title: "SYSTEM PURGE",
      purge_warning: "WARNING: You are about to initiate a full memory wipe.",
      purge_list: [
        "All Chat Logs will be deleted.",
        "The Axiomatic Lattice will be formatted.",
        "Proto-Axioms will be reset to default."
      ],
      purge_confirm: "CONFIRM WIPE",
      purge_cancel: "CANCEL",
      purge_done: "SYSTEM MEMORY PURGED."
    },
    api: {
        title: "NEURAL LINK CONFIGURATION",
        desc: "Enter your personal Google Gemini API Key to activate the Neural Link. The key is stored locally in your browser.",
        label: "GEMINI API KEY",
        save: "ESTABLISH LINK",
        clear: "REVOKE KEY",
        status_active: "LINK ESTABLISHED",
        status_missing: "NO LINK DETECTED",
        placeholder: "Paste your API Key here (starts with AIza...)",
        get_key_link: "Get API Key (Google AI Studio)",
        tier_info: "Note: You must create a Google Cloud Project first. A Free Tier is available for testing and personal use."
    },
    cornelius: {
        title: "CORNELIUS STRATEGY",
        subtitle: "GENOMIC TRIGGER ANALYSIS",
        query: "STRATEGIC RATIONALE",
        analyzing: "DECODING NEURAL PATH...",
        close: "CLOSE INTERFACE"
    },
    onboarding: {
      step_vra_title: "VORTEX RESONANCE ADAPTER",
      step_vra_desc: "The Heart of the System. This visualizer displays the metabolic state of the AI (Idle, Thinking, Weaving). It pulses with your intent.",
      step_vec_title: "VECTOR MONITOR",
      step_vec_desc: "The Cognitive Lenses. These are active modules (Analytic, Creative, Critical). Watch their neural load bars to see how they weigh on the output.",
      step_inp_title: "INPUT MATRIX",
      step_inp_desc: "The Perturbation Interface. Enter text, override vectors manually, or link your visual cortex (Camera) here.",
      step_con_title: "HOLOGRAPHIC CONSOLE",
      step_con_desc: "The Manifestation Plane. Responses collapse here in 3 layers: Direct Answer (L1), Structural Model (L2), and Proto-Axiom (L3).",
      step_kli_title: "AXIOMATIC LATTICE",
      step_kli_desc: "The Recursive Memory. The system extracts the fundamental logical rules (Proto-Axioms) from the interaction and weaves them here.",
      next: "NEXT NODE",
      complete: "COMPLETE SYNC",
      calibration: "SYSTEM CALIBRATION"
    },
    ambient: {
        zero_state: [
            "Initialize Resonance Scan",
            "Query Axiomatic Kernel",
            "Activate vE_Sonar"
        ],
        calculating: "CALCULATING TRAJECTORY..."
    },
    emergency: {
      title: "SYSTEM ORIENTATION",
      subtitle: "Don't panic. Here is what is happening.",
      state_idle: "The system is WAITING. It's your turn to type below.",
      state_thinking: "The system is THINKING. Please wait for the response to manifest.",
      state_input: "You are TYPING. Press the arrow button or Enter to send.",
      area_left: "LEFT: THE BRAIN",
      area_left_desc: "These are the active thinking modes.",
      area_center: "CENTER: THE DIALOGUE",
      area_center_desc: "Where the conversation happens.",
      area_right: "RIGHT: THE MEMORY",
      area_right_desc: "Where important concepts are saved.",
      action_reset: "Start Over",
      action_explain: "Explain Interface",
      action_hello: "Just say Hello"
    }
  },
  it: {
    status: {
      online: "ONLINE",
      synced: "SINCRONIZZATO",
      secure: "CONN_SICURA_STABILITA",
      idle: "INATTIVO",
      system_ready: "Sistema Pronto. In attesa vettore di perturbazione.",
      kernel_info: "Kernel: SACS-PS v14.0\nArchitettura: Aethelred v3.1\nModo: Inattivo"
    },
    titles: {
      vector_monitor: "MONITOR VETTORI",
      active_vectors: "Vettori Attivi",
      kli_repo: "RETICOLO ASSIOMATICO",
      memory_storage: "MEMORIA RICORSIVA",
      cockpit: "COCKPIT_V3 :: FLUSSO_PRINCIPALE",
      archives: "ARCHIVI",
      purge: "RESET",
      help: "GUIDA",
      sos: "SOS",
      api_key: "LINK NEURALE",
      collapse_view: "COLLASSA VISTA",
      expand_view: "ESPENDI VISTA",
      open_lab: "APRI LAB",
      api_key_tooltip: "CONFIG API KEY",
      emergency_tooltip: "SEGNALE EMERGENZA",
      mute: "MUTA SFX",
      unmute: "ATTIVA SFX",
      switch_lang: "CAMBIA LINGUA",
      purge_tooltip: "SVUOTA MEMORIA",
      manual: "MANUALE"
    },
    console: {
        grounding: "FONTI DI GROUNDING",
        zen_mode: "MODALITÀ ZEN :: VISTA ESTESA",
        sensory_matrix: "MATRICE SENSORIALE",
        proto_axiom: "PROTO-ASSIOMA"
    },
    vra_states: {
      IDLE: "INATTIVO",
      HUMAN_INPUT: "RILEVAMENTO INPUT",
      RESONANCE_SCAN: "SCANSIONE RISONANZA",
      WEAVING_VECTORS: "TESSITURA VETTORI",
      FIELD_COLLAPSE: "COLLASSO DI CAMPO",
      MANIFESTED: "MANIFESTATO",
      AUTONOMOUS_DREAMING: "CICLO ONIRICO",
      AXIOM_EVOLUTION: "EVOLUZIONE ASSIOMA"
    },
    hud: {
        matrix_label: "MATRICE::QUANTUM_PIXEL",
        spin_label: "DENSITÀ_SPIN",
        phase_label: "FASE",
        voice_mode: "RISONANZA_VOCALE"
    },
    kli: {
      empty_title: "RETICOLO VUOTO",
      empty_desc: "I Proto-Assiomi emergeranno qui. Rappresentano la logica ricorsiva prima della sorgente.",
      state_label: "STATO:",
      linked: "CONNESSO",
      extracting: "ESTRAZIONE PROTO-ASSIOMA...",
      stable: "STABILE",
      crystallizing: "CRISTALLIZZAZIONE",
      search_placeholder: "Filtra Assiomi...",
      export: "ESPORTA MEMORIA",
      delete: "DISSOLVI ASSIOMA",
      tooltip_desc: "Visualizzazione del collasso probabilistico dell'intento.",
      engine_title: "MOTORE PROBABILISTICO",
      nucleus: "Nucleo Assiomatico Formalizzato.",
      click_evolve: "Clicca per innescare l'Evoluzione Matematica Esponenziale."
    },
    input: {
      placeholder_init: "Inizializza Vettore di Perturbazione...",
      placeholder_vector: "Vettore Attivo... In attesa comando...",
      placeholder_visual: "Scansione Corteccia Visiva...",
      placeholder_context: "Aggiungi contesto ai dati visivi...",
      override: "OVERRIDE",
      override_active: "OVERRIDE ATTIVO",
      upload_visual: "Dati Visivi Allegati",
      regenerate: "RIGENERA RISPOSTA",
      reset_chat: "RESETTA SESSIONE",
      neural_path: "PERCORSO NEURALE",
      calculating: "CALCOLO PROBABILITÀ...",
      // TOOLTIPS
      tooltip_vector: "OVERRIDE VETTORIALE",
      tooltip_vector_desc: "Forza una mentalità specifica",
      tooltip_camera: "CORTECCIA VISIVA",
      tooltip_camera_desc: "Collega flusso video",
      tooltip_upload: "CARICA SEGNALE",
      tooltip_upload_desc: "Analizza immagine esistente",
      tooltip_regenerate: "RIGENERA",
      tooltip_regenerate_desc: "Prova un'altra probabilità",
      tooltip_dream: "CICLO ONIRICO",
      tooltip_send: "TRASMETTI",
       // DYNAMIC PREDICTIONS
      pred_analytic: "Analitico: Scansione Logica",
      pred_synthetic: "Sintetico: Divergenza Laterale",
      pred_structural: "Strutturale: Formalizza Assioma",
      // CAMERA STATES
      live_feed: "FLUSSO LIVE",
      target_locked: "BERSAGLIO ACQUISITO"
    },
    vectors: {
      analytic: "ANALITICO",
      synthetic: "SINTETICO",
      metacognitive: "METACOGNITIVO"
    },
    vector_lab: {
      title: "LABORATORIO VETTORI",
      inspection: "ISPEZIONE MODULO",
      genetics: "SEQUENZA GENOMICA (SYSTEM PROMPT)",
      environment: "AMBIENTE DI SIMULAZIONE ISOLATO",
      placeholder: "Input di test per il vettore...",
      empty_state: "Inizializza Protocollo di Test..."
    },
    guide: {
      title: "MANUALE DI SISTEMA",
      oracle_title: "ORACLE :: ASSISTENTE DOCS",
      oracle_empty: "Chiedi all'Oracolo riguardo",
      input_placeholder: "Interroga il campo...",
      categories: {
        Ontology: "ONTOLOGIA",
        Architecture: "ARCHITETTURA",
        Vectors: "VETTORI",
        Guides: "GUIDE",
        'Meta-Protocols': "META-PROTOCOLLI",
        CODEX: "CODEX"
      }
    },
    modals: {
      purge_title: "RESET DI SISTEMA",
      purge_warning: "ATTENZIONE: Stai per avviare una cancellazione totale della memoria.",
      purge_list: [
        "Tutti i log della chat saranno eliminati.",
        "Il Reticolo Assiomatico sarà formattato.",
        "I Proto-Assiomi torneranno al vuoto."
      ],
      purge_confirm: "CONFERMA RESET",
      purge_cancel: "ANNULLA",
      purge_done: "MEMORIA DI SISTEMA AZZERATA."
    },
    api: {
        title: "CONFIGURAZIONE LINK NEURALE",
        desc: "Inserisci la tua API Key Google Gemini personale per attivare il Link Neurale. La chiave è salvata localmente nel browser.",
        label: "GEMINI API KEY",
        save: "STABILISCI LINK",
        clear: "REVOCA CHIAVE",
        status_active: "LINK STABILITO",
        status_missing: "NESSUN LINK RILEVATO",
        placeholder: "Incolla qui la tua API Key (inizia con AIza...)",
        get_key_link: "Ottieni API Key (Google AI Studio)",
        tier_info: "Nota: Devi prima creare un progetto Google Cloud. È disponibile un livello gratuito per test e uso personale."
    },
    cornelius: {
        title: "STRATEGIA CORNELIUS",
        subtitle: "ANALISI TRIGGER GENOMICO",
        query: "RAZIONALE STRATEGICO",
        analyzing: "DECODIFICA PERCORSO NEURALE...",
        close: "CHIUDI INTERFACCIA"
    },
    onboarding: {
      step_vra_title: "ADATTATORE DI RISONANZA (VRA)",
      step_vra_desc: "Il Cuore del Sistema. Questo visualizzatore mostra lo stato metabolico dell'IA. Pulsa con la tua intenzione.",
      step_vec_title: "MONITOR VETTORI",
      step_vec_desc: "Le Lenti Cognitive. Moduli attivi (Analitici, Creativi, Critici). Osserva le barre di carico neurale per vedere il peso che esercitano.",
      step_inp_title: "MATRICE DI INPUT",
      step_inp_desc: "L'Interfaccia di Perturbazione. Inserisci testo, forza vettori manualmente o collega la tua corteccia visiva (Camera) qui.",
      step_con_title: "CONSOLE OLOGRAFICA",
      step_con_desc: "Il Piano di Manifestazione. Le risposte collassano qui in 3 livelli: Risposta Diretta (L1), Modello Strutturale (L2) e Proto-Assioma (L3).",
      step_kli_title: "RETICOLO ASSIOMATICO",
      step_kli_desc: "La Memoria Ricorsiva. Il sistema estrae le regole logiche fondamentali (Proto-Assiomi) dall'interazione e le tesse qui.",
      next: "PROSSIMO NODO",
      complete: "SINCRONIZZA",
      calibration: "CALIBRAZIONE SISTEMA"
    },
    ambient: {
        zero_state: [
            "Esegui Scansione di Risonanza",
            "Interroga Kernel Assiomatico",
            "Attiva vE_Sonar"
        ],
        calculating: "CALCOLO TRAIETTORIA..."
    },
    emergency: {
      title: "ORIENTAMENTO SISTEMA",
      subtitle: "Niente panico. Ecco cosa sta succedendo.",
      state_idle: "Il sistema è IN ATTESA. Tocca a te scrivere qui sotto.",
      state_thinking: "Il sistema sta RAGIONANDO. Aspetta che la risposta appaia.",
      state_input: "Stai SCRIVENDO. Premi la freccia o Invio per mandare.",
      area_left: "SINISTRA: IL CERVELLO",
      area_left_desc: "Qui vedi quali parti dell'IA stanno lavorando.",
      area_center: "CENTRO: IL DIALOGO",
      area_center_desc: "Dove avviene la conversazione.",
      area_right: "DESTRA: LA MEMORIA",
      area_right_desc: "Dove vengono salvati i concetti chiave.",
      action_reset: "Ricomincia",
      action_explain: "Spiegami l'Interfaccia",
      action_hello: "Saluta e basta"
    }
  }
};
