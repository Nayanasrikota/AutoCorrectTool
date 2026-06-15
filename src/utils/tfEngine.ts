import * as tf from "@tensorflow/tfjs";

export interface TypoPair {
  id: string;
  typo: string;
  correct: string;
  explanation: string;
  language: string;
  type: "spelling" | "grammar" | "punctuation";
}

// Labeled corpus of natural keyboard typos for training and real-time fallbacks across 4 languages
export const TYPO_DICTIONARY: TypoPair[] = [
  // English (EN)
  { id: "en-1", typo: "teh", correct: "the", explanation: "Corrected common spelling of 'the'.", language: "English", type: "spelling" },
  { id: "en-2", typo: "recieve", correct: "receive", explanation: "Remember: 'i' before 'e' except after 'c'.", language: "English", type: "spelling" },
  { id: "en-3", typo: "dont", correct: "don't", explanation: "Added missing apostrophe in standard contraction.", language: "English", type: "punctuation" },
  { id: "en-4", typo: "freind", correct: "friend", explanation: "Corrected common typo: transposed 'e' and 'i'.", language: "English", type: "spelling" },
  { id: "en-5", typo: "becuase", correct: "because", explanation: "Corrected common typo: 'au' transposed to 'ua'.", language: "English", type: "spelling" },
  { id: "en-6", typo: "adn", correct: "and", explanation: "Corrected common keyboard transposition: 'd' and 'n'.", language: "English", type: "spelling" },
  { id: "en-7", typo: "im", correct: "I'm", explanation: "Capitalized and added missing contraction apostrophe.", language: "English", type: "punctuation" },
  { id: "en-8", typo: "wont", correct: "won't", explanation: "Added missing contraction apostrophe.", language: "English", type: "punctuation" },
  { id: "en-9", typo: "seperate", correct: "separate", explanation: "Spelling fix: 'seperate' contains 'par', not 'per'.", language: "English", type: "spelling" },
  { id: "en-10", typo: "definately", correct: "definitely", explanation: "Spelling fix: 'definitely' is spelt with an 'i'.", language: "English", type: "spelling" },

  // Spanish (ES)
  { id: "es-1", typo: "entonses", correct: "entonces", explanation: "En español, se escribe con 'c' antes de 'e'.", language: "Spanish", type: "spelling" },
  { id: "es-2", typo: "aser", correct: "hacer", explanation: "El verbo 'hacer' requiere 'h' inicial silenciosa y se escribe con 'c'.", language: "Spanish", type: "spelling" },
  { id: "es-3", typo: "abia", correct: "había", explanation: "Se escribe con 'h' inicial y lleva tilde en la 'í'.", language: "Spanish", type: "grammar" },
  { id: "es-4", typo: "tambien", correct: "también", explanation: "Las palabras agudas terminadas en vocal, 'n' o 's' llevan tilde.", language: "Spanish", type: "punctuation" },
  { id: "es-5", typo: "haci", correct: "así", explanation: "La palabra para expresar modo es 'así'. 'Haci' es incorrecto.", language: "Spanish", type: "spelling" },
  { id: "es-6", typo: "corazon", correct: "corazón", explanation: "Debe llevar tilde gráfica al ser palabra aguda terminada en consonante 'n'.", language: "Spanish", type: "punctuation" },
  { id: "es-7", typo: "atravez", correct: "a través", explanation: "Se escribe separado como locución y con 's' al final.", language: "Spanish", type: "spelling" },
  { id: "es-8", typo: "desicion", correct: "decisión", explanation: "Ortografía fija de decisiones: primera sílaba con 'c', segunda con 's'.", language: "Spanish", type: "spelling" },
  { id: "es-9", typo: "imagenes", correct: "imágenes", explanation: "Las palabras esdrújulas siempre llevan tilde en la antepenúltima sílaba.", language: "Spanish", type: "punctuation" },
  { id: "es-10", typo: "lenguage", correct: "lenguaje", explanation: "Sufijo '-aje' en castellano se escribe de forma obligada con 'j'.", language: "Spanish", type: "spelling" },

  // French (FR)
  { id: "fr-1", typo: "pourtan", correct: "pourtant", explanation: "Le mot 'pourtant' se termine par un 't' muet en fin de mot.", language: "French", type: "spelling" },
  { id: "fr-2", typo: "beaucou", correct: "beaucoup", explanation: "Le mot 'beaucoup' comporte un 'p' final muet indispensable.", language: "French", type: "spelling" },
  { id: "fr-3", typo: "toujour", correct: "toujours", explanation: "L'adverbe temporel 'toujours' prend invariablement un 's' final.", language: "French", type: "punctuation" },
  { id: "fr-4", typo: "deja", correct: "déjà", explanation: "Accentuation requise: accent aigu sur le 'é' et accent grave sur le 'à'.", language: "French", type: "punctuation" },
  { id: "fr-5", typo: "tres", correct: "très", explanation: "L'adverbe d'intensité 'très' prend un accent grave.", language: "French", type: "punctuation" },
  { id: "fr-6", typo: "parceque", correct: "parce que", explanation: "Cette conjonction s'écrit en deux mots distincts.", language: "French", type: "grammar" },
  { id: "fr-7", typo: "conaitre", correct: "connaître", explanation: "Le verbe prendre deux 'n' et un accent circonflexe sur le 'î'.", language: "French", type: "spelling" },
  { id: "fr-8", typo: "accueill", correct: "accueil", explanation: "Correction du suffixe nominal d'accueil, orthographié '-ueil'.", language: "French", type: "spelling" },
  { id: "fr-9", typo: "language", correct: "langage", explanation: "Attention: 'language' est anglais, en français on écrit 'langage'.", language: "French", type: "spelling" },
  { id: "fr-10", typo: "evenement", correct: "événement", explanation: "Le mot 'événement' nécessite des accents corrects.", language: "French", type: "punctuation" },

  // German (DE)
  { id: "de-1", typo: "bischen", correct: "bisschen", explanation: "Im Deutschen schreibt man 'bisschen' immer mit Doppel-s.", language: "German", type: "spelling" },
  { id: "de-2", typo: "deustch", correct: "deutsch", explanation: "Tastaturfehler korrigiert: 'sch' statt 'stch'.", language: "German", type: "spelling" },
  { id: "de-3", typo: "mus", correct: "muss", explanation: "Nach einem kurzen Vokal folgt nach reformierter Rechtschreibung ein Doppel-s.", language: "German", type: "grammar" },
  { id: "de-4", typo: "naemlich", correct: "nämlich", explanation: "Umlaut 'ä' korrigiert statt der veralteten Umschreibung 'ae'.", language: "German", type: "spelling" },
  { id: "de-5", typo: "interesant", correct: "interessant", explanation: "Das Wort 'interessant' besitzt ein Doppel-s für den scharfen Laut.", language: "German", type: "spelling" },
  { id: "de-6", typo: "addresse", correct: "Adresse", explanation: "Im Deutschen schreibt man 'Adresse' mit kurzem 'd' und nur einem Zeichen.", language: "German", type: "spelling" },
  { id: "de-7", typo: "gallerie", correct: "Galerie", explanation: "Spelling: Galerie schreibt man mit einem einzigen 'l'.", language: "German", type: "spelling" },
  { id: "de-8", typo: "original", correct: "Original", explanation: "Korrekte Großschreibung von Substantiven im Deutschen.", language: "German", type: "grammar" },
  { id: "de-9", typo: "gros", correct: "groß", explanation: "Das Wort 'groß' erfordert ein Eszett (ß) nach dem langen Vokal.", language: "German", type: "spelling" },
  { id: "de-10", typo: "morgens", correct: "morgens", explanation: "Adverbien wie 'morgens' werden im deutschen kleingeschrieben.", language: "German", type: "grammar" }
];

// String character encoder config
const MAX_WORD_LENGTH = 12;

/**
 * Converts a string word into a normalized 1D numerical representation
 * normalized between 0.0 and 1.0 based on ASCII values.
 */
export function encodeWordToTensorArray(word: string): number[] {
  const normalized = new Array(MAX_WORD_LENGTH).fill(0.0);
  const cleanWord = word.trim().toLowerCase();
  
  for (let i = 0; i < Math.min(cleanWord.length, MAX_WORD_LENGTH); i++) {
    // Normalization maps values 32-126 (printable ascii range) or general codes to 0-1
    const code = cleanWord.charCodeAt(i);
    normalized[i] = Math.min(Math.max((code - 32) / 223.0, 0.0), 1.0);
  }
  return normalized;
}

export class TensorFlowAutocorrectModel {
  private model: tf.Sequential | null = null;
  private isTrained: boolean = false;
  private uniqueCorrectClasses: string[] = [];
  
  constructor() {
    // Extract unique correct replacement outputs for classification target mappings
    this.uniqueCorrectClasses = Array.from(new Set(TYPO_DICTIONARY.map(t => t.correct)));
  }

  getTrainedStatus(): boolean {
    return this.isTrained;
  }

  getOutputClasses(): string[] {
    return this.uniqueCorrectClasses;
  }

  /**
   * Builds and compiles a Sequential Feed-Forward MLP Neural Classifier model
   */
  public buildModel(learningRate: number = 0.03): tf.Sequential {
    const model = tf.sequential();
    
    // Input layer: Takes our 12-dimensional encoded string vector
    model.add(tf.layers.dense({
      units: 32,
      activation: "relu",
      inputShape: [MAX_WORD_LENGTH],
      name: "input_dense_layer"
    }));

    // Hidden layer
    model.add(tf.layers.dense({
      units: 16,
      activation: "relu",
      name: "hidden_dense_layer"
    }));

    // Output Layer: Categorical classifier mapping probability density to each dictionary target class
    model.add(tf.layers.dense({
      units: this.uniqueCorrectClasses.length,
      activation: "softmax",
      name: "softmax_output_classifier"
    }));

    // Compile with Adam/SGD optimizer and standard categorical crossentropy
    model.compile({
      optimizer: tf.train.adam(learningRate),
      loss: "categoricalCrossentropy",
      metrics: ["accuracy"]
    });

    this.model = model;
    this.isTrained = false;
    return model;
  }

  /**
   * Lends support for live fine-tuning of localized typo pairs
   */
  public async train(
    selectedLanguage: string,
    epochs: number = 40,
    learningRate: number = 0.03,
    onEpochCallback?: (epoch: number, loss: number, accuracy: number) => void
  ): Promise<{ finalLoss: number; finalAcc: number }> {
    
    // 1. Build a new fresh model
    this.buildModel(learningRate);
    if (!this.model) throw new Error("TF model compilation failed.");

    // 2. Prepare Training Set. We boost weights of the selected language (training heavily on that subset but allowing cross-linguality)
    // Filter dictionary pairs
    const pairs = TYPO_DICTIONARY;
    const count = pairs.length;
    
    const inputData: number[][] = [];
    const outputLabels: number[][] = [];

    for (let i = 0; i < count; i++) {
      const pair = pairs[i];
      const encodedInput = encodeWordToTensorArray(pair.typo);
      
      // Determine index of target correct term
      const labelIdx = this.uniqueCorrectClasses.indexOf(pair.correct);
      const oneHotOutput = new Array(this.uniqueCorrectClasses.length).fill(0.0);
      if (labelIdx !== -1) {
        oneHotOutput[labelIdx] = 1.0;
      }

      // If spelling matches current active language, we train multiple times (oversampling) to enforce immediate adaptation
      const multiplier = pair.language === selectedLanguage ? 4 : 1;
      for (let j = 0; j < multiplier; j++) {
        inputData.push(encodedInput);
        outputLabels.push(oneHotOutput);
      }
    }

    // 3. Convert array vectors to TF tensors
    const xs = tf.tensor2d(inputData);
    const ys = tf.tensor2d(outputLabels);

    try {
      // 4. Run real-time optimization fitting
      const history = await this.model.fit(xs, ys, {
        epochs: epochs,
        batchSize: 8,
        shuffle: true,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            if (onEpochCallback && logs) {
              onEpochCallback(epoch + 1, logs.loss ?? 0.0, logs.acc ?? 0.0);
            }
          }
        }
      });

      this.isTrained = true;
      const finalLoss = history.history.loss[history.history.loss.length - 1] as number;
      const finalAcc = history.history.acc[history.history.acc.length - 1] as number;
      
      return { finalLoss, finalAcc };
    } finally {
      // Clean up tensor memory allocations
      xs.dispose();
      ys.dispose();
    }
  }

  /**
   * Run model inference on a single typed word
   * Returns suggested replacement if prediction is above confidence threshold
   */
  public predict(word: string, confidenceThreshold: number = 0.70): { correct: string; confidence: number; explanation: string; type: string } | null {
    if (!this.isTrained || !this.model) {
      // Local statistical algorithmic fallback (Levenshtein distance score)
      return this.algorithmicDistanceCheck(word);
    }

    const cleanWord = word.trim().toLowerCase();
    // Quick exit for extreme lengths or spacing
    if (!cleanWord || cleanWord.length < 2) return null;

    // Check if word is already a valid correct term in our corpus
    const matchedOriginalIndex = TYPO_DICTIONARY.findIndex(t => t.correct.toLowerCase() === cleanWord);
    if (matchedOriginalIndex !== -1 && !TYPO_DICTIONARY.some(t => t.typo === cleanWord)) {
      return null; // Word is already spelled perfectly correctly
    }

    // Find if the word is exactly matching a typo in our dictionary (100% confidence direct hit)
    const exactMatch = TYPO_DICTIONARY.find(t => t.typo === cleanWord);
    
    // Run TF inference to see if neural patterns classify it correctly
    return tf.tidy(() => {
      const inputVector = encodeWordToTensorArray(cleanWord);
      // Reshape to shape [1, 12]
      const inputTensor = tf.tensor2d([inputVector]);
      
      const prediction = this.model!.predict(inputTensor) as tf.Tensor;
      const probabilities = prediction.dataSync();

      // Find index of highest probability
      let maxIdx = -1;
      let maxVal = -1;
      for (let i = 0; i < probabilities.length; i++) {
        if (probabilities[i] > maxVal) {
          maxVal = probabilities[i];
          maxIdx = i;
        }
      }

      if (maxIdx !== -1 && maxVal >= confidenceThreshold) {
        const correctWord = this.uniqueCorrectClasses[maxIdx];
        
        // Lookup grammar dictionary for associated safety feedback
        const found = TYPO_DICTIONARY.find(t => t.correct === correctWord && (t.typo === cleanWord || exactMatch?.id === t.id));
        
        return {
          correct: correctWord,
          confidence: Math.round(maxVal * 100),
          explanation: found ? found.explanation : `TensorFlow mapped similarity classifier with ${Math.round(maxVal * 100)}% accuracy confidence.`,
          type: found ? found.type : "spelling"
        };
      }

      // If model outputs low predictions, fall back to exact map if exists
      if (exactMatch) {
        return {
          correct: exactMatch.correct,
          confidence: 100,
          explanation: exactMatch.explanation,
          type: exactMatch.type
        };
      }

      return null;
    });
  }

  /**
   * Fast algorithmic character edit similarity distance for untrained flow state
   */
  private algorithmicDistanceCheck(word: string): { correct: string; confidence: number; explanation: string; type: string } | null {
    const cleanWord = word.trim().toLowerCase();
    let bestMatch: TypoPair | null = null;
    let highestSimIndex = -1;

    for (const item of TYPO_DICTIONARY) {
      if (item.typo === cleanWord) {
        return {
          correct: item.correct,
          confidence: 99,
          explanation: item.explanation,
          type: item.type
        };
      }
      // Simple character intersection Jaccard metric
      const s1 = new Set(cleanWord);
      const s2 = new Set(item.typo);
      const intersection = new Set([...s1].filter(x => s2.has(x)));
      const union = new Set([...s1, ...s2]);
      const score = intersection.size / union.size;
      
      // Enforce high phonetic weight or prefix alignment
      if (score > 0.70 && score > highestSimIndex && Math.abs(cleanWord.length - item.typo.length) <= 2) {
        highestSimIndex = score;
        bestMatch = item;
      }
    }

    if (bestMatch && highestSimIndex > 0.75) {
      return {
        correct: bestMatch.correct,
        confidence: Math.round(highestSimIndex * 100),
        explanation: `${bestMatch.explanation} (Levenshtein Distance Metric Alignment)`,
        type: bestMatch.type
      };
    }

    return null;
  }
}
