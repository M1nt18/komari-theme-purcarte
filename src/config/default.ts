// 配置类型定义
export interface ConfigOptions {
  isShowConfigEditButtonInLogined: boolean; // 是否在登录时显示配置编辑按钮
  mainWidth: number; // 主内容宽度百分比
  backgroundImage: string; // 桌面端背景图片URL
  backgroundImageMobile: string; // 移动端背景图片URL
  enableVideoBackground: boolean; // 是否启用视频背景
  videoBackgroundUrl: string; // 桌面端视频背景URL
  videoBackgroundUrlMobile: string; // 移动端视频背景URL
  backgroundAlignment: string; // 背景对齐方式
  blurValue: number; // 磨砂玻璃模糊值
  enableBlur: boolean;
  enableTrafficForecast: boolean;
  enableUnlockTest: boolean;
  blurBackgroundColor: string; // 磨砂玻璃背景颜色
  enableTransparentTags: boolean; // 是否启用标签透明背景
  tagDefaultColorList: string; // 标签默认颜色列表
  selectThemeColor: ColorType; // 默认主题颜色
  enableLocalStorage: boolean; // 是否启用本地存储
  selectedDefaultView: ViewModeType; // 默认视图模式
  selectedDefaultAppearance: AppearanceType; // 默认外观模式
  statusCardsVisibility: string; // 状态卡片显示控制
  selectedHeaderStyle: HeaderStyle; // 标题栏样式
  enableLogo: boolean; // 是否启用Logo
  logoUrl: string; // Logo图片URL
  enableTitle: boolean; // 是否启用标题
  titleText: string; // 标题文本
  enableSearchButton: boolean; // 是否启用搜索按钮
  enableAdminButton: boolean; // 是否启用管理员按钮
  enableRankingButton: boolean;
  selectedFooterStyle: FooterStyle; // 页脚样式
  enableJsonRPC2Api: boolean; // 是否启用 JSON-RPC2 API 适配
  isShowStatsInHeader: boolean; // 是否在标题栏中显示统计信息
  mergeGroupsWithStats: boolean; // 是否在统计栏中合并分组
  enableStatsBar: boolean; // 是否启用统计栏
  enableSortControl: boolean; // 是否启用排序控制
  isOfflineNodesBehind: boolean; // 是否启用离线节点置后显示
  enableGroupedBar: boolean; // 是否启用分组栏
  defaultSelectedGroup: string; // 默认选择展示分组
  selectMobileDefaultView: ViewModeType; // 移动端默认展示视图
  enableSwap: boolean; // 是否启用SWAP显示
  pingChartTimeInPreview: number; // 预览详情的延迟图表时间范围，单位为小时
  enableInstanceDetail: boolean; // 是否启用实例详情
  enablePingChart: boolean; // 是否启用延迟图表
  enableConnectBreaks: boolean; // 是否启用连接断点
  pingChartMaxPoints: number; // 延迟图表最大点数
  enableCardPingChart: boolean; // 是否在卡片中显示延迟图表
  cardPingChartTaskName: string; // 卡片延迟图表匹配的任务名
  cardPingChartNodeTasks: string;
  cardPingChartFallbackTaskId: number; // 未匹配任务名时回退的任务 ID
  cardPingChartHours: number; // 卡片延迟图表时间范围，单位为小时
  cardPingChartMaxBars: number; // 卡片延迟图表柱状点数量
  isShowHWBarInCard: boolean; // 是否在卡片中显示硬件信息栏
  enableCardExpiryBadge: boolean; // 是否在节点名称右侧显示到期剩余时间
  enableCardConnectionMetrics: boolean; // 是否在网络信息上方显示 TCP/UDP 连接数
  selectTrafficProgressStyle: "circular" | "linear"; // 流量进度条样式
  enableListItemProgressBar: boolean; // 是否启用列表视图进度条
  customTexts: string; // 自定义UI文本
}

// 默认配置值
export const DEFAULT_CONFIG: ConfigOptions = {
  isShowConfigEditButtonInLogined: true,
  mainWidth: 85,
  backgroundImage: "/themes/PurCarte/dist/purcarte-assets/purcarte-background-v1.webp",
  backgroundImageMobile: "",
  enableVideoBackground: false,
  videoBackgroundUrl: "/themes/PurCarte/dist/purcarte-assets/LanternRivers_1080p15fps2Mbps3s.mp4",
  videoBackgroundUrlMobile: "",
  backgroundAlignment: "cover,top",
  blurValue: 10,
  enableBlur: true,
  enableTrafficForecast: true,
  enableUnlockTest: true,
  blurBackgroundColor: "rgba(255, 255, 255, 0.5)|rgba(0, 0, 0, 0.5)",
  enableTransparentTags: true,
  tagDefaultColorList:
    "ruby,gray,gold,bronze,brown,yellow,amber,orange,tomato,red",
  selectThemeColor: "violet",
  enableLocalStorage: true,
  selectedDefaultView: "grid",
  selectedDefaultAppearance: "system",
  statusCardsVisibility:
    "currentTime:true,currentOnline:true,regionOverview:true,trafficOverview:true,networkSpeed:true",
  selectedHeaderStyle: "fixed",
  enableLogo: false,
  logoUrl: "/themes/PurCarte/dist/purcarte-assets/logo.png",
  enableTitle: true,
  titleText: "",
  enableSearchButton: true,
  enableAdminButton: true,
  enableRankingButton: true,
  selectedFooterStyle: "fixed",
  enableJsonRPC2Api: false,
  isShowStatsInHeader: false,
  mergeGroupsWithStats: false,
  enableStatsBar: true,
  enableSortControl: false,
  isOfflineNodesBehind: false,
  enableGroupedBar: true,
  defaultSelectedGroup: "",
  selectMobileDefaultView: "grid",
  enableSwap: true,
  pingChartTimeInPreview: 24,
  enableInstanceDetail: true,
  enablePingChart: true,
  enableConnectBreaks: false,
  pingChartMaxPoints: 0,
  enableCardPingChart: true,
  cardPingChartTaskName: "全部（三网）",
  cardPingChartNodeTasks: "{}",
  cardPingChartFallbackTaskId: 1,
  cardPingChartHours: 24,
  cardPingChartMaxBars: 20,
  isShowHWBarInCard: true,
  enableCardExpiryBadge: true,
  enableCardConnectionMetrics: true,
  selectTrafficProgressStyle: "linear",
  enableListItemProgressBar: true,
  customTexts: "",
};
// 定义颜色类型
export type ColorType =
  | "ruby"
  | "gray"
  | "gold"
  | "bronze"
  | "brown"
  | "yellow"
  | "amber"
  | "orange"
  | "tomato"
  | "red"
  | "crimson"
  | "pink"
  | "plum"
  | "purple"
  | "violet"
  | "iris"
  | "indigo"
  | "blue"
  | "cyan"
  | "teal"
  | "jade"
  | "green"
  | "grass"
  | "lime"
  | "mint"
  | "sky";
export const allColors: ColorType[] = [
  "ruby",
  "gray",
  "gold",
  "bronze",
  "brown",
  "yellow",
  "amber",
  "orange",
  "tomato",
  "red",
  "crimson",
  "pink",
  "plum",
  "purple",
  "violet",
  "iris",
  "indigo",
  "blue",
  "cyan",
  "teal",
  "jade",
  "green",
  "grass",
  "lime",
  "mint",
  "sky",
];

export type AppearanceType = "light" | "dark" | "system";
export const allAppearance: AppearanceType[] = ["light", "dark", "system"];

export type ViewModeType = "grid" | "table" | "compact";
export type SiteStatus =
  | "public"
  | "private-unauthenticated"
  | "private-authenticated"
  | "authenticated";

export type HeaderStyle = "fixed" | "levitation";
export type FooterStyle = "fixed" | "levitation" | "followContent" | "hidden";
