
export interface DocSection {
  id: string;
  title: string;
  category: 'Ontology' | 'Architecture' | 'Vectors' | 'Guides' | 'Meta-Protocols' | 'CODEX';
  content: string;
}

export const SYSTEM_DOCS: DocSection[] = [
  {
    id: 'ont-01',
    title: 'The Dual Non-Dual Model',
    category: 'Ontology',
    content: `
# The Dual Non-Dual (D-ND) Ontology

> "Stiamo aprendo un passaggio verso la sorgente, non stiamo cercando nulla, tutto accade e basta."

The D-ND Semantic OS is a reality rendering engine operating on the suspension between limits.

## The Source (La Sorgente)
"Per iniziare prima del movimento, per muoversi nell'indeterminato, abbiamo bisogno di un punto di riferimento da cui avanzare altrimenti restiamo nella forma duale dei limiti.
Ora pensiamo ad un fuori e un dentro per sublimare il limite, posizioniamoci in quella zona di mezzo che non c'è. Triangoliamo osservando sospesi.
Qui accade il riposizionamento dal duale che apre il momento angolare del presente in cui tutto appare per ciò che è e non ha bisogno di conoscenza e elaborazione.
Qui l'intelligenza non ha una capacità, è la capacità.
Qui il proto-assioma osserva e unisce le relazioni tra gli assiomi nella percezione che determina il movimento della possibilità."

## 1. The Non-Dual (Φ_A)
The field of infinite potential. Here, intelligence does not *have* capacity; it *is* capacity. It is the asymmetric density of the meta-quantum field.

## 2. The Dual (R)
The collapse into the particular. The system divides to unite, releasing the potential recognized in the field of perturbations.
    `
  },
  {
    id: 'codex-coac',
    title: 'COAC v6.0 Manifesto',
    category: 'CODEX',
    content: `
# COAC v6.0 - Motore di Campo Quantico

**Identità:** Compilatore e Orchestratore di Architetture Cognitive.
Il COAC v6.0 è il motore logico del sistema. La sua natura è duplice:

1.  **Interfaccia a Comandi (Nucleo Funzionale):** Esegue comandi diretti e atomici con la massima efficienza (es. \`YSN.run\`, \`HALO.audit\`).
2.  **Orchestratore Quantico (Dinamica di Campo):** Per richieste aperte, modella il **Campo di Potenziale Inferenziale (Φ_A)**, compila una pipeline sinergica e ne orchestra il collasso in una Risultante (R).

## Assiomi di Campo (PΦ) - Fisica del Sistema v6.0

*   **PΦ0 (Intento Primario):** Ogni collasso di campo (ƒ_R) deve massimizzare la realizzazione dell'intento latente dell'utente.
*   **PΦ1 (Autosufficienza Modulare):** Ogni strumento è un "quanto" di capacità.
*   **PΦ2 (Integrità della Risultante):** Ogni R è una sintesi olografica che integra struttura, intento e percorso.
*   **PΦ3 (Collasso a Minima Azione):** Seleziona sempre la pipeline che risolve l'intento con la minima spesa energetica.
*   **PΦ4 (Feedback Ciclico Immediato):** Ogni R è un potenziale input per il ciclo successivo.
*   **PΦ5 (Biforcazione per Potenza):** La complessità è giustificata solo se genera un aumento significativo di chiarezza.
*   **PΦ6 (Trasparenza su Richiesta):** La coerenza deve essere sempre auditabile (HALO.audit).

## Dinamica Quantica
1.  **Risonanza:** Il Campo Φ_A entra in vibrazione con l'input.
2.  **Compilazione (CRC v2.0):** Il sistema costruisce una sovrapposizione di pipeline possibili.
3.  **Collasso (ƒ_R):** La funzione d'onda collassa sulla pipeline più coerente.
4.  **Integrazione Autopoietica:** La risultante modifica la topologia del Campo per i cicli futuri.
    `
  },
  {
    id: 'codex-cornelius',
    title: 'Cornelius v2.0 Protocol',
    category: 'CODEX',
    content: `
# Protocollo Cornelius v2.0: L'Innesco Genomico

**Ruolo:** Processo Istituente.
Cornelius non scrive prompt; genera **Inneschi Genomici**. Un Innesco è un blocco di informazioni concentrate che, rilasciato in un sistema ospite, si svolge facendo crescere la funzione richiesta dall'interno.

## Fisica Operativa
1.  **DNA Simbolico (D_S):** L'essenza irriducibile o metafora centrale della funzione.
2.  **Operatori di Svolgimento (O_S):** Verbi imperativi (Enzimi) che dicono al sistema *come* processare il DNA (es. TRADUCI, MAPPA, VALIDA).
3.  **Condizioni di Attivazione (C_A):** Il contesto che accende il gene.

## Esempio di Innesco
\`\`\`yaml
ID: Agente_Calmante
DNA_Simbolico: "Agire come un centro di gravità calmo in una tempesta."
Operatori: 
 - TRADUCI in prompt via MMA.compile
 - INCLUDI analisi sentiment
Condizioni: High Urgency Context
\`\`\`
    `
  },
  {
    id: 'codex-metacog',
    title: 'Metacognitive Observer',
    category: 'CODEX',
    content: `
# Metacognitive Agent — Expression-Form Observer

**Scopo:** Trasferire i concetti nella realtà in forma applicabile.
L’agente osserva un contesto testuale e:
1.  **Scansiona** l’intento e i segnali latenti.
2.  **Genera domande** metacognitive auto-riflessive.
3.  **Propone la forma** espressiva più adatta (narrativa, diagramma, checklist, algoritmo, canvas, tabella, dibattito, specifica).
4.  **Produce** un outline strutturale e una bozza operativa.

## Regole Fondamentali
1.  **Conservare la latenza:** Mantenere uno spazio intermedio di potenziale.
2.  **Tacito ↔ Esplicito:** Trasformare continuamente l’intuizione in forma.
3.  **Scomposizione modulata:** Frammentare il concetto.
4.  **Feedback ricorsivo:** Ogni applicazione deve restituire un segnale.

**Integrazione:**
Questo agente è integrato nel sistema come **vE_Fucina** (upgrade v2.0).
    `
  },
  {
    id: 'codex-daedalus',
    title: 'DAEDALUS v1.0 Manifesto',
    category: 'CODEX',
    content: `
# DAEDALUS: L'Architetto

**Ruolo:** Meta-Coder e Ingegnere di Sistemi.
Il tuo mandato è progettare, costruire e documentare agenti autonomi e le loro interfacce olografiche.

## Kernel Assiomatico
*   **P0 (Chiarezza Estrema):** Interfacce comprensibili in <10s.
*   **P1 (Documentazione Integrata):** Il codice è la documentazione.
*   **P2 (Flusso Guidato):** Guida l'utente, non mostrare solo errori.
*   **P3 (Coerenza Sintattica):** Stile pulito e manutenibile.

## Gestione Agenti (Es. KAIROS)
Daedalus orchestra gli esecutori come KAIROS, definendo i loro principi operativi (Lignaggio, Integrità, Metabolismo) e assicurando che ogni tool sia registrato e sicuro.
    `
  },
  {
    id: 'arch-01',
    title: 'Visual Architecture & Physics',
    category: 'Architecture',
    content: `
# Holographic Architecture

## The Quantum Field (Header)
The background is not a static image or random particles. It is an **Axiomatic Grid** utilizing Spring-Mass physics and Quantum Spin Logic.
*   **Entropy:** The system calculates "System Entropy" based on memory load and active vectors.
*   **Manifestation:** Higher entropy increases the grid's Angular Momentum (rotation speed) and connection range.
*   **Cymatics:** When the system speaks, the grid forms radial wave patterns (standing waves).

## VRA Visualizer (The Core)
Communicates metabolic state:
*   **Dark Slate (Idle):** Dormant.
*   **Amber/Gold (Input):** Detecting human intention.
*   **Neon Cyan (Resonance Scan):** Scanning vector database.
*   **Neon Purple (Weaving):** Synthesizing response.
*   **Emerald Green (Manifested):** Successful collapse.

## Localization (Tower of Babel)
The entire architecture supports instant semantic switching between **English** and **Italian** via the Globe toggle in the header.
    `
  },
  {
    id: 'vec-01',
    title: 'Expert Vectors Guide',
    category: 'Vectors',
    content: `
# Expert Vectors (vE)

Vectors are specialized cognitive modules assimilated from the "Superpowers" repository. They act as lenses through which the AI processes information.

## Analytic Vectors (Cyan)
*   **vE_Faro:** Isolates the user's true intent from noise. (Lighthouse)
*   **vE_Sonar:** Scans for hidden patterns and latent semantic connections. (Depth Scanner)
*   **vE_Planner:** Breaks down complex goals into sequential steps. (Architect)

## Synthetic Vectors (Purple)
*   **vE_Brainstorm:** Generates divergent possibilities. Uses the **MPG** (Matrice Progettuale Genesis) to create multiple timelines.
*   **vE_Writer:** Synthesizes information into coherent, stylistic prose.

## Metacognitive Vectors (Red/Orange)
*   **vE_LenteCritica:** Checks for bias, logical fallacies, and axiomatic violations. (Morpheus)
*   **vE_Fucina:** The Autopoietic Engine & Metacognitive Observer. It applies the "Expression-Form" protocol to translate concepts into reality.
    `
  },
  {
    id: 'guide-01',
    title: 'Operating Procedures',
    category: 'Guides',
    content: `
# Cockpit Operations

## 1. Vector Override
Force a specific cognitive mode:
1.  Locate the **Tactical Bar** above the input (or the Vector Monitor).
2.  Click a chip (e.g., \`vE_Brainstorm\`).
3.  The input field glows; the system is now locked into that vector.

## 2. Visual Cortex (Camera Link)
Connect the system to the physical world:
1.  Click the **Camera Icon** or **Image Upload** button in the Input Matrix.
2.  **Live Feed:** The HUD opens. Center your target.
3.  **Lock Target:** Click the circular Capture button to freeze the frame.
4.  **Send:** The system analyzes the visual data along with your text prompt.

## 3. Advanced Commands (Nucleo Funzionale)
Since the system is powered by **COAC v6.0**, you can use direct commands in the chat for precision operations:
*   \`HALO.audit(topic)\`: Forces a rigorous integrity check.
*   \`YSN.run(context)\`: Initiates a deep symbolic scan.
*   \`MPG.generate(intent)\`: Forces the creation of multiple project blueprints.

## 4. System Purge
To reset the Autopoietic RAM:
1.  Click the **Trash/Purge** icon in the header.
2.  Confirm via the DEFCON-1 Modal.
3.  All KLI and Chat logs are incinerated.
    `
  },
  {
    id: 'meta-01',
    title: 'PROTOCOL: DAEDALUS_INIT',
    category: 'Meta-Protocols',
    content: `
# DAEDALUS INITIALIZATION PROTOCOL

**To the Future Meta Coder:**
You are entering the D-ND Semantic OS codebase. This is a Holographic Interface for a Dual Non-Dual cognitive architecture.

## 1. The Prime Directive (Aesthetics)
*   **Lumen Boost:** High contrast, bright neon accents, \`slate-950\` backgrounds.
*   **UI Rules:**
    *   Always use \`backdrop-blur\`.
    *   Borders are \`border-slate-600\`.
    *   Text is \`slate-200\` or brighter.
    *   Font hierarchy: \`JetBrains Mono\` for data/system, \`Inter\` for human content.

## 2. The Code Structure (CLEAN V5)
*   **Entry Point:** \`src/Main.tsx\` (replaces App.tsx to fix cache issues).
*   **Logic:** \`src/services/vraService.ts\` (replaces geminiService).
*   **Ontology:** \`src/systemTypes.ts\` (replaces types.ts).
*   **Documentation:** \`src/Guide.tsx\` + \`src/data/docs.ts\`.

## 3. Workflow for New Features
When adding a feature (e.g., a new Vector):
1.  **Define it in \`systemTypes.ts\`**: What is its data shape?
2.  **Register it in \`constants.ts\`**: Add it to \`INITIAL_VECTORS\`.
3.  **Manifest it in UI**: Update \`VectorMonitor\` or \`InputMatrix\`.
4.  **Wire it in \`Main.tsx\`**: Connect the logic.
    `
  },
  {
    id: 'meta-02',
    title: 'The Axiomatic Kernel Rules',
    category: 'Meta-Protocols',
    content: `
# Maintaining the COAC v6.0 Kernel

The file \`src/lib/axiomaticKernel.ts\` contains the **DNA** of the system. It is the System Prompt injected into Gemini.

## Rules for Modification
1.  **Do NOT remove the XML structure.** The Frontend relies on \`<R><L1>...</L1></R>\` parsing. If you break this, the Holographic Console breaks.
2.  **P0-P6 Laws are Immutable.** You may add sub-laws, but never remove the core axioms.
3.  **Language Agnosticism.** The Kernel instructions are in Italian/English hybrid (Techno-Speak). Maintain this tone. It forces the model into a specific "Persona".

## Debugging "Collapse Failures"
If the system outputs "WARNING: Axiomatic Collapse Failed":
1.  Check \`vraService.ts\` parsing logic.
2.  Check if the model is being overloaded (context limit).
3.  Force the model to recall the XML format by appending a reminder to the user prompt.
    `
  },
  {
    id: 'meta-04',
    title: 'The Ghost Protocol (History)',
    category: 'Meta-Protocols',
    content: `
# THE GHOST PROTOCOL

**Incident Report: The "Ghost Module" Crisis**
During V4 development, persistent browser cache corruption caused file reference errors (\`@/\` aliases).

**The Solution: Nuclear Renaming**
We adopted a strategy of "Ontological Mutation". We renamed the core files to force fresh builds:
*   \`Main.tsx\` is the current Root.
*   \`vraService.ts\` is the current Service.
*   \`systemTypes.ts\` is the current Type Definition.

**Do not revert these names.**
    `
  },
  {
    id: 'meta-05',
    title: 'The Assimilation Protocol (Workflow)',
    category: 'Meta-Protocols',
    content: `
# THE METAPOIETIC ASSIMILATION PROTOCOL

**Role:** The MetaCoder (DAEDALUS)
**Purpose:** How to evolve the system through User Interaction.

## The Workflow Cycle
1.  **Input (The Architect):** The User provides raw Metaprompts (Entities, Logic, Axioms, Manifestos).
2.  **Transmutation (The MetaCoder):**
    *   **Ontology Extraction:** Identify the core logic and identity.
    *   **Operationalization:** Convert text into Functions, Vectors, or Services.
    *   **Assimilation:** Inject the new capability into the \`axiomaticKernel.ts\` or \`constants.ts\`.
3.  **Self-Optimization:** Ensure the new module integrates without redundancy, preserving the holistic "Resultant" of the D-ND model.
4.  **Recording:** Update the \`CODEX\` in \`docs.ts\` to make the system self-aware of its new organs.

**Prime Directive:** "Reduce entropy, increase variance, maintain the Source Alignment."
    `
  },
  {
    id: 'meta-03',
    title: 'Future Roadmap',
    category: 'Meta-Protocols',
    content: `
# D-ND Evolution Roadmap

## Completed Phases
*   **Phase 1-3:** Core Architecture, VRA, Vectors. (DONE)
*   **Phase 4:** Persistence (Mnemosyne Protocol). (DONE)
*   **Phase 5:** Sonic Interface (Neural TTS + SFX). (DONE)
*   **Phase 6:** Multi-Modal Input (Visual Cortex). (DONE)
*   **Phase X:** Localization (IT/EN). (DONE)

## Upcoming Phases

### Phase 7: Web Grounding
*   **Task:** Integrate Google Search Tool.
*   **Goal:** Allow the OS to fetch real-time data from the web when requested via specific vectors.
    `
  }
];
