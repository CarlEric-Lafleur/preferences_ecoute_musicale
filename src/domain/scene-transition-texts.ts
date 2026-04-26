import { SortCriterionEnum } from "./enums";
import texts from "./scene-transition-texts.json";

const CONCLUSION_KEY = "CONCLUSION";

const SCENE_TRANSITION_TEXTS: Record<string, string> = texts as Record<string, string>;

export const getSceneTransitionText = (
  baseCriterion: SortCriterionEnum,
  comparisonCriterion: SortCriterionEnum,
): string | null => {
  return SCENE_TRANSITION_TEXTS[`${baseCriterion}_${comparisonCriterion}`] ?? null;
};

export const getMapMorphConclusionText = (baseCriterion: SortCriterionEnum): string | null => {
  return SCENE_TRANSITION_TEXTS[`${baseCriterion}_${CONCLUSION_KEY}`] ?? null;
};

export const MAP_SCENE_EPILOGUE_TEXT: string =
  SCENE_TRANSITION_TEXTS["MAP_EPILOGUE"] ?? "";

export const INTRODUCTION_TEXT: string = `Bienvenue dans cette exploration interactive dédiée à l’évolution contemporaine de la consommation musicale.

Au cours des deux dernières décennies, l’avènement du streaming a profondément redéfini les modèles de distribution et les habitudes culturelles. Pour décrypter cette mutation, notre étude porte sur un jeu de données contenant les informations de 5 000 utilisateurs suivis entre 2018 et 2024. Le comportement de chaque utilisateur est décrit à travers 11 variables explicatives sans donnée manquante, s’organisant en trois catégories :

<strong>Profil de l’utilisateur</strong> : âge, pays de résidence, plateforme utilisée et type d’abonnement.
<strong>Préférences musicales</strong> : style musical le plus écouté, artiste le plus écouté.
<strong>Comportement d’écoute</strong> : temps d’écoute quotidien, nombre de musiques aimées, moment d’écoute dans la journée, taux de découverte de nouvelles musiques, taux de réécoute.

Ce projet a été conçu comme un <em>outil d'aide à la décision</em> pour les acteurs clés de l’industrie : plateformes de streaming, départements marketing, équipes d’analyse de données, ainsi que les labels et producteurs. En mettant en lumière les corrélations entre profils démographiques, contextes temporels et comportements d’écoute, nous offrons une clé de lecture stratégique pour orienter vos futures décisions et comprendre les dynamiques qui font battre le monde de la musique.

L'exploration commence ici.`;
