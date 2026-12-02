import api from './client';
import type { AiAnalysis, AiRecommendation } from './types';

// Le site n'appelle JAMAIS le service Python directement : il passe par Spring Boot (/api/ai/...).

/** Suggestion de catégorie / type de panne / priorité à partir de la description (modèle Python côté serveur, ou mots-clés si le service est indisponible). */
export const analyzeDescription = async (description: string, equipementId?: number): Promise<AiAnalysis> =>
  (await api.post<AiAnalysis>('/ai/analyze', { description, equipementId })).data;

export const recommendReplacement = async (equipementId: number): Promise<AiRecommendation> =>
  (await api.post<AiRecommendation>('/ai/recommend-replacement', { equipementId })).data;

export interface ModeleInfo {
  nbExemples: number;
  entraineLe: string;
  evaluation: { precisionCategorie: number; precisionPriorite: number; plis: number } | null;
  categories: string[];
  algorithme: string;
  ajoutes?: number;
  comparaison?: Record<'categorie' | 'priorite', Record<string, number>>;
  meilleur?: Record<'categorie' | 'priorite', string>;
}

export interface ChatReponse {
  reponse: string;
  lien?: string | null;
  libelle?: string | null;
  intention?: string | null;
  confiance?: number;
}

/** Assistant de discussion (chatbot du modèle Python côté serveur). */
export const envoyerChat = async (message: string): Promise<ChatReponse> =>
  (await api.post<ChatReponse>('/ai/chat', { message })).data;

/** Informations sur le modèle entraîné (administrateur). */
export const getModeleInfo = async (): Promise<ModeleInfo> => (await api.get<ModeleInfo>('/ai/modele')).data;

/** Ré-entraînement du modèle avec les réclamations de la base (administrateur). */
export const entrainerModele = async (): Promise<ModeleInfo> => (await api.post<ModeleInfo>('/ai/entrainer')).data;
