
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
      sos: "SOS"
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
      reset_chat: "RESET SESSION"
    },
    vectors: {
      analytic: "ANALYTIC",
      synthetic: "SYNTHETIC",
      metacognitive: "METACOGNITIVE"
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
      sos: "SOS"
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
      reset_chat: "RESETTA SESSIONE"
    },
    vectors: {
      analytic: "ANALITICO",
      synthetic: "SINTETICO",
      metacognitive: "METACOGNITIVO"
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
