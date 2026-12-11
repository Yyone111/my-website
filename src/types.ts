/* ===== 全站共享类型定义 ===== */

/** 顶部导航项（同时是路由表） */
export interface NavItem {
  key: string;
  label: string;
  index: string;
  hash: string;
  hidden?: boolean;
  children?: NavChild[];
}

export interface NavChild {
  key: string;
  label: string;
  hash: string;
}

/** 精选作品 */
export interface Project {
  key: string;
  title: string;
  desc: string;
  detail: string;
  tags: string[];
  tone: string;
  meta: string;
  icon: string;
  category: string;
  year: string;
}

/** 技能条目 */
export interface Skill {
  name: string;
  level: number;
  note: string;
}

/** 技能分组 */
export interface SkillGroup {
  title: string;
  icon: string;
  desc: string;
  items: Skill[];
}

/** 成长里程碑 */
export interface Milestone {
  period: string;
  title: string;
  text: string;
  tag: string;
}

/** 成长足迹 */
export interface TimelineItem {
  period: string;
  text: string;
}

/** 首页统计徽标 */
export interface Stat {
  value: string;
  label: string;
}

/** Hero 打字机轮换语录 */
export interface HeroSlogan {
  text: string;
  accent: string;
}

/** 首页时光相册照片 */
export interface GalleryItem {
  id: number;
  caption: string;
  year: string;
  tone: [string, string];
  src?: string;
}

/** 联系页卡片 */
export interface ContactCard {
  key: string;
  label: string;
  value: string;
  desc: string;
  icon: string;
  href?: string;
  action?: string;
}

/** 首页格言 */
export interface Motto {
  zh: string;
  en: string;
}

/** 首页「此刻」状态 */
export interface NowStatus {
  label: string;
  value: string;
}

/** 旅行照片配置 */
export interface TravelPhoto {
  src: string;
  caption?: string;
}

/** 旅行图片库条目 */
export interface TravelImage {
  label: string;
  src: string;
}

/** 最近足迹 */
export interface TravelRecent {
  id: number;
  city: string;
  date: string;
  tone: [string, string];
  src?: string;
}

/** 最新足迹大图卡 */
export interface TravelLatest {
  city: string;
  date: string;
  note: string;
  tone: [string, string];
}

/** 设备性能等级 */
export type PerformanceTier = "high" | "medium" | "low";
