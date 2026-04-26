import {
  AggregationPresetEnum,
  SortCriterionEnum,
  SubscriptionTypeEnum,
  UiTextKeyEnum,
} from "@/domain/enums";
import { RangeBucketInterface, SelectOptionInterface } from "@/domain/interfaces";

export const DATASET_PUBLIC_PATH =
  "/data/Global_Music_Streaming_Listener_Preferences.csv";

export const DEFAULT_SORT_CRITERION = SortCriterionEnum.Platform;
export const DEFAULT_AGGREGATION_PRESET = AggregationPresetEnum.Ten;

export const AGE_BUCKETS: RangeBucketInterface[] = [
  { key: "AGE_13_20", label: "13-20", min: 13, max: 20 },
  { key: "AGE_21_30", label: "21-30", min: 21, max: 30 },
  { key: "AGE_31_40", label: "31-40", min: 31, max: 40 },
  { key: "AGE_41_50", label: "41-50", min: 41, max: 50 },
  { key: "AGE_51_60", label: "51-60", min: 51, max: 60 },
];

export const SONGS_LIKED_BUCKETS: RangeBucketInterface[] = [
  { key: "SONGS_0_99", label: "0-99", min: 0, max: 99 },
  { key: "SONGS_100_199", label: "100-199", min: 100, max: 199 },
  { key: "SONGS_200_299", label: "200-299", min: 200, max: 299 },
  { key: "SONGS_300_399", label: "300-399", min: 300, max: 399 },
  { key: "SONGS_400_500", label: "400-500", min: 400, max: 500 },
];

export const DISCOVER_ENGAGEMENT_BUCKETS: RangeBucketInterface[] = [
  { key: "DISC_0_24", label: "0-24%", min: 0, max: 24 },
  { key: "DISC_25_49", label: "25-49%", min: 25, max: 49 },
  { key: "DISC_50_74", label: "50-74%", min: 50, max: 74 },
  { key: "DISC_75_100", label: "75-100%", min: 75, max: 100 },
];

export const REPEAT_SONG_RATE_BUCKETS: RangeBucketInterface[] = [
  { key: "REP_0_24", label: "0-24%", min: 0, max: 24 },
  { key: "REP_25_49", label: "25-49%", min: 25, max: 49 },
  { key: "REP_50_74", label: "50-74%", min: 50, max: 74 },
  { key: "REP_75_100", label: "75-100%", min: 75, max: 100 },
];

export const MINUTES_BUCKET_RANGE_START = 10;
export const MINUTES_BUCKET_RANGE_END = 600;
export const MINUTES_BUCKET_RANGE_SIZE = 60;

export const ANNOTATION_FONT_SIZE_MD = "13px";
export const ANNOTATION_FONT_SIZE_SM = "12px";
export const GROUP_LABEL_FONT_SIZE = "13px";
export const AXIS_LABEL_FONT_SIZE = "12px";

export const GROUP_RECTANGLE_ROW_COUNT = 10;
export const GROUP_RECTANGLE_ADAPTIVE_ROW_COUNT_LIMIT = 24;
export const POINT_DIAMETER = 6;
export const POINT_GAP = 7;
export const GROUP_GAP = 6;
export const GROUP_VERTICAL_GAP = 50;
export const GROUP_LABEL_ROW_HEIGHT = 58;
export const GROUP_LABEL_VERTICAL_OFFSET = 14;
export const GROUP_MIN_WIDTH = 52;
export const COMPARATIVE_BUCKET_COLUMN_COUNT = 5;
export const DISSOCIATION_VERTICAL_GAP = 30;
export const COMPARATIVE_BUCKET_GAP = 34;

export const LEGEND_MARKER_DIAMETER = 8;

export const POINT_ANIMATION_DURATION_SECONDS = 0.7;
export const STEP_COOLDOWN_MS = 900;
export const SCROLL_DELTA_THRESHOLD = 200;

export const COLOR_PALETTE: string[] = [
  "#4E79A7",
  "#F28E2B",
  "#E15759",
  "#76B7B2",
  "#59A14F",
  "#EDC948",
  "#B07AA1",
  "#FF9DA7",
  "#9C755F",
  "#BAB0AC",
  "#2F4B7C",
  "#D37295",
];

export const SUBSCRIPTION_DISPLAY_LABELS: Record<SubscriptionTypeEnum, string> = {
  [SubscriptionTypeEnum.Premium]: "Premium",
  [SubscriptionTypeEnum.Free]: "Non-payant",
};

export const LISTENING_TIME_DISPLAY_LABELS: Record<string, string> = {
  "Morning": "Matin",
  "Afternoon": "Après-midi",
  "Night": "Soir",
};

export const GENRE_DISPLAY_LABELS: Record<string, string> = {
  "Classical": "Classique",
  "Country": "Country",
  "EDM": "EDM",
  "Hip-Hop": "Hip-Hop",
  "Jazz": "Jazz",
  "Metal": "Metal",
  "Pop": "Pop",
  "R&B": "R&B",
  "Reggae": "Reggae",
  "Rock": "Rock",
};

export const COUNTRY_DISPLAY_LABELS: Record<string, string> = {
  "USA": "États-Unis",
  "Canada": "Canada",
  "UK": "Royaume-Uni",
  "Germany": "Allemagne",
  "France": "France",
  "Australia": "Australie",
  "Brazil": "Brésil",
  "India": "Inde",
  "Japan": "Japon",
  "South Korea": "Corée du Sud",
};

export const SORT_CRITERION_LABELS: Record<SortCriterionEnum, string> = {
  [SortCriterionEnum.Artist]: "Artiste",
  [SortCriterionEnum.Age]: "Age",
  [SortCriterionEnum.Platform]: "Plateforme",
  [SortCriterionEnum.SubscriptionType]: "Type d'abonnement",
  [SortCriterionEnum.Genre]: "Style musical",
  [SortCriterionEnum.Country]: "Pays",
  [SortCriterionEnum.ScreenTime]: "Temps d'écran journalier",
  [SortCriterionEnum.SongsLiked]: "Chansons aimées",
  [SortCriterionEnum.ListeningTime]: "Moment d'écoute",
  [SortCriterionEnum.DiscoverEngagement]: "Taux hebdomadaire de découverte de musiques",
  [SortCriterionEnum.RepeatSongRate]: "Taux de répétition",
};

export const SORT_CRITERION_OPTIONS: SelectOptionInterface[] = [
  {
    value: SortCriterionEnum.Artist,
    label: SORT_CRITERION_LABELS[SortCriterionEnum.Artist],
  },
  {
    value: SortCriterionEnum.Age,
    label: SORT_CRITERION_LABELS[SortCriterionEnum.Age],
  },
  {
    value: SortCriterionEnum.Platform,
    label: SORT_CRITERION_LABELS[SortCriterionEnum.Platform],
  },
  {
    value: SortCriterionEnum.SubscriptionType,
    label: SORT_CRITERION_LABELS[SortCriterionEnum.SubscriptionType],
  },
  {
    value: SortCriterionEnum.Genre,
    label: SORT_CRITERION_LABELS[SortCriterionEnum.Genre],
  },
  {
    value: SortCriterionEnum.Country,
    label: SORT_CRITERION_LABELS[SortCriterionEnum.Country],
  },
  {
    value: SortCriterionEnum.ScreenTime,
    label: SORT_CRITERION_LABELS[SortCriterionEnum.ScreenTime],
  },
  {
    value: SortCriterionEnum.SongsLiked,
    label: SORT_CRITERION_LABELS[SortCriterionEnum.SongsLiked],
  },
  {
    value: SortCriterionEnum.ListeningTime,
    label: SORT_CRITERION_LABELS[SortCriterionEnum.ListeningTime],
  },
  {
    value: SortCriterionEnum.DiscoverEngagement,
    label: SORT_CRITERION_LABELS[SortCriterionEnum.DiscoverEngagement],
  },
  {
    value: SortCriterionEnum.RepeatSongRate,
    label: SORT_CRITERION_LABELS[SortCriterionEnum.RepeatSongRate],
  },
];

export const SCROLL_COMPARISON_CRITERION_ORDER: SortCriterionEnum[] = [
  SortCriterionEnum.Age,
  SortCriterionEnum.Platform,
  SortCriterionEnum.Genre,
  SortCriterionEnum.Country,
  SortCriterionEnum.ScreenTime,
  SortCriterionEnum.Artist,
  SortCriterionEnum.SongsLiked,
  SortCriterionEnum.ListeningTime,
  SortCriterionEnum.DiscoverEngagement,
  SortCriterionEnum.RepeatSongRate,
];

export const UI_TEXTS: Record<UiTextKeyEnum, string> = {
  [UiTextKeyEnum.MetadataTitle]: "INF8808 - Préférences d'écoute musicale",
  [UiTextKeyEnum.MetadataDescription]:
    "Visualisation des préférences d'écoute mondiale en points agrégés.",
  [UiTextKeyEnum.PageTitle]: "Préférences d'écoute musicale mondiale",
  [UiTextKeyEnum.CommandPanelTitle]: "Panneau de commande",
  [UiTextKeyEnum.SortByLabel]: "Trier les points par",
  [UiTextKeyEnum.RowsPerPointLabel]: "Nombre de personnes par point",
  [UiTextKeyEnum.LegendTitle]: "Légende",
  [UiTextKeyEnum.CommandPanelExpandLabel]: "Afficher le panneau",
  [UiTextKeyEnum.CommandPanelCollapseLabel]: "Réduire le panneau",
  [UiTextKeyEnum.CommandPanelAcronym]: "S",
  [UiTextKeyEnum.LoadingMessage]: "Chargement des données...",
  [UiTextKeyEnum.ErrorMessagePrefix]: "Erreur",
};

export const EMPTY_ERROR_MESSAGE = "";
export const POINT_ID_PREFIX = "POINT";
export const VISUALIZATION_CANVAS_FALLBACK_WIDTH = 900;
export const VISUALIZATION_CANVAS_MIN_WIDTH = 280;
export const SCENE_ID_PREFIX = "SCENE";
export const SCENE_TITLE_BASE_PREFIX = "Répartition par";
export const SCENE_TITLE_COMPARISON_PREFIX = "Distribution";
export const SCENE_TITLE_DISSOCIATED_SUFFIX = "vue dissociée";
export const SCENE_TITLE_CONNECTOR = "selon";
export const SCENE_TITLE_MAP_MORPH =
  "Comment varie le nombre de minutes écoutées par jour selon le pays?";

export const MAP_WORLD_TOPOLOGY_PUBLIC_PATH = "/data/world-countries.json";
export const MAP_PADDING = 18;

export const MAP_MIN_BUBBLE_RADIUS = 10;
export const MAP_MAX_BUBBLE_RADIUS = 34;
export const MAP_BUBBLE_SCALE_UP_FACTOR = 4;
export const MAP_BUBBLE_NORMALIZE_FACTOR = 20;

export const MAP_MIN_POINT_DIAMETER = 4;
export const MAP_MAX_POINT_DIAMETER = 10;

export const MAP_BASE_FILL = "#e2e8f0";
export const MAP_BASE_STROKE = "#94a3b8";
export const MAP_BUBBLE_START = "#38bdf8";
export const MAP_BUBBLE_END = "#0369a1";
export const MAP_MORPH_POINT_COLOR = "#0ea5e9";
export const SCROLL_SCENE_DEFAULT_GROUP_COLOR = "#000000";

export const STEP_INDICATOR_ACTIVE_SIZE = 14;
export const STEP_INDICATOR_DEFAULT_SIZE = 9;
export const STEP_INDICATOR_MAP_ACTIVE_INNER_SIZE = 8;
export const STEP_INDICATOR_MAP_DEFAULT_INNER_SIZE = 5;
export const STEP_INDICATOR_DISSOCIATED_RADIUS = 2;
export const STEP_INDICATOR_ROUND_RADIUS = "50%";
export const STEP_INDICATOR_ACTIVE_COLOR = "#0284c7";
export const STEP_INDICATOR_DISSOCIATED_COLOR = "#94a3b8";
export const STEP_INDICATOR_DEFAULT_COLOR = "#cbd5e1";
export const STEP_INDICATOR_INNER_COLOR = "#f8fafc";
export const STEP_INDICATOR_TRANSITION =
  "width 200ms ease, height 200ms ease, background-color 200ms ease, background 200ms ease";

export const COUNTRY_NAME_ALIASES: Record<string, string> = {
  US: "USA",
  "United States": "USA",
  "United States of America": "USA",
  "U.S.A.": "USA",
  "United Kingdom": "UK",
  "Great Britain": "UK",
};

export const COUNTRY_COORDINATES: Record<string, { latitude: number; longitude: number }> = {
  Canada: { latitude: 56.1304, longitude: -106.3468 },
  USA: { latitude: 37.0902, longitude: -95.7129 },
  Mexico: { latitude: 23.6345, longitude: -102.5528 },
  Brazil: { latitude: -14.235, longitude: -51.9253 },
  UK: { latitude: 55.3781, longitude: -3.436 },
  France: { latitude: 46.2276, longitude: 2.2137 },
  Germany: { latitude: 51.1657, longitude: 10.4515 },
  India: { latitude: 20.5937, longitude: 78.9629 },
  Japan: { latitude: 36.2048, longitude: 138.2529 },
  Australia: { latitude: -25.2744, longitude: 133.7751 },
};
