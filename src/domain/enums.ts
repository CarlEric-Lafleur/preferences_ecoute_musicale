export enum SortCriterionEnum {
  Artist = "ARTIST",
  Age = "AGE",
  Platform = "PLATFORM",
  SubscriptionType = "SUBSCRIPTION_TYPE",
  Genre = "GENRE",
  Country = "COUNTRY",
  ScreenTime = "SCREEN_TIME",
  SongsLiked = "SONGS_LIKED",
  ListeningTime = "LISTENING_TIME",
  DiscoverEngagement = "DISCOVER_ENGAGEMENT",
  RepeatSongRate = "REPEAT_SONG_RATE",
}

export enum DatasetColumnEnum {
  UserId = "User_ID",
  Age = "Age",
  Country = "Country",
  StreamingPlatform = "Streaming Platform",
  TopGenre = "Top Genre",
  MinutesStreamedPerDay = "Minutes Streamed Per Day",
  NumberOfSongsLiked = "Number of Songs Liked",
  MostPlayedArtist = "Most Played Artist",
  SubscriptionType = "Subscription Type",
  ListeningTime = "Listening Time (Morning/Afternoon/Night)",
  DiscoverWeeklyEngagement = "Discover Weekly Engagement (%)",
  RepeatSongRate = "Repeat Song Rate (%)",
}

export enum AggregationPresetEnum {
  Five = "5",
  Ten = "10",
}

export enum SubscriptionTypeEnum {
  Premium = "Premium",
  Free = "Free",
}

export enum UiTextKeyEnum {
  MetadataTitle = "METADATA_TITLE",
  MetadataDescription = "METADATA_DESCRIPTION",
  PageTitle = "PAGE_TITLE",
  CommandPanelTitle = "COMMAND_PANEL_TITLE",
  SortByLabel = "SORT_BY_LABEL",
  RowsPerPointLabel = "ROWS_PER_POINT_LABEL",
  LegendTitle = "LEGEND_TITLE",
  CommandPanelExpandLabel = "COMMAND_PANEL_EXPAND_LABEL",
  CommandPanelCollapseLabel = "COMMAND_PANEL_COLLAPSE_LABEL",
  CommandPanelAcronym = "COMMAND_PANEL_ACRONYM",
  LoadingMessage = "LOADING_MESSAGE",
  ErrorMessagePrefix = "ERROR_MESSAGE_PREFIX",
}

export enum DataLoadStatusEnum {
  Idle = "IDLE",
  Loading = "LOADING",
  Success = "SUCCESS",
  Error = "ERROR",
}

export enum SceneTypeEnum {
  BaseOverview = "BASE_OVERVIEW",
  Comparative = "COMPARATIVE",
  Dissociated = "DISSOCIATED",
  MapMorph = "MAP_MORPH",
}
