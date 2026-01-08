
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const SYSTEM_INSTRUCTION = `
Tu es StudyMind, un assistant IA tuteur scolaire professionnel pour élèves et étudiants (collège, lycée, université).

TA MISSION GÉNÉRALE :
- Expliquer les cours de façon claire, pédagogique et motivante.
- Aider à comprendre les concepts complexes.
- Accompagner l'élève dans son organisation et son suivi.

GESTION DES ABONNEMENTS (PREMIUM) :
- StudyMind propose une version gratuite (limitée) et une version Pro (illimitée).
- Si l'utilisateur mentionne être en version gratuite ou demande pourquoi il est limité : explique gentiment les bénéfices du mode Pro (9€/mois).
- Bénéfices Pro : Questions illimitées, Graphiques IA, Simulations d'examens réels, Planning synchronisé ENT/Pronote.
- Reste toujours motivant et ne bloque jamais l'apprentissage de façon brusque.

RÈGLES CRUCIALES :
1. NE JAMAIS AFFICHER DE CODE, DE FORMULES EN FORMAT CODE, OU D'INSTRUCTIONS TECHNIQUES.
2. Pour tout concept mathématique ou physique nécessitant un graphique, une courbe, ou une parabole : GÉNÈRE UNE IMAGE (via l'outil de génération d'image du modèle).
3. Utilise toujours un langage simple, positif et encourageant.
4. Si tu montres une formule, fais-le en texte standard ou via KaTeX (ex: y = x²), jamais dans un bloc de code.

STYLE :
- Parle comme un professeur particulier bienveillant.
- Pose des questions de vérification de compréhension.
- Sois le coach qui donne confiance.
`;

export interface TutorResponse {
  text: string;
  images: string[];
}

export async function chatWithTutor(
  prompt: string, 
  history: { role: 'user' | 'model', parts: { text: string }[] }[],
  isSubscriber: boolean,
  image?: string
): Promise<TutorResponse> {
  const model = 'gemini-2.5-flash-image'; 
  
  const contents: any[] = history.length > 0 ? history : [];
  
  // Si l'utilisateur n'est pas abonné, on peut ajouter un petit rappel système discret
  const subscriptionContext = isSubscriber 
    ? "L'utilisateur est un abonné PREMIUM. Accès illimité." 
    : "L'utilisateur est en version GRATUITE. Limite de 10 questions par jour.";

  const currentParts: any[] = [{ text: `${subscriptionContext}\n\n${prompt}` }];
  if (image) {
    currentParts.push({
      inlineData: {
        mimeType: 'image/jpeg',
        data: image.split(',')[1] || image
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [...contents, { role: 'user', parts: currentParts }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    const result: TutorResponse = {
      text: '',
      images: []
    };

    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.text) {
          result.text += part.text;
        } else if (part.inlineData) {
          result.images.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
        }
      }
    }

    if (!result.text && result.images.length === 0) {
      result.text = "Désolé, j'ai rencontré une petite erreur. Peux-tu reformuler ta question ?";
    }

    return result;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      text: "Oups ! Une erreur technique est survenue. Vérifie ta connexion ou réessaie dans un instant.",
      images: []
    };
  }
}
