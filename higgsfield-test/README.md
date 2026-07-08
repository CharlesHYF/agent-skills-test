# SANGKEE DPS1-Pro — Landing cinematográfica

	以 Amazon 墨西哥站在售商品 SANGKEE DPS1-Pro 滴滤咖啡机 (ASIN B0DM2MMRY2) 为对象的西语单页滚动叙事落地站。全部事实、图片与视频只取自官方列表, 不虚构任何卖点; 页面沿 "夜晚预约 → 破晓冲煮 → 清晨共享" 的时间线切换夜/晨双主题。

## 技术栈

- Vite 6 + TypeScript (vanilla, 无框架)
- GSAP 3 + ScrollTrigger (入场/视差/计数/主题区间切换)
- Lenis (平滑滚动)
- Bitter Variable + Archivo Variable (阿根廷字体厂牌, 自托管)

## 运行

```bash
npm install
npm run dev      # http://localhost:5178 (strictPort)
npm run build    # tsc 类型检查 + 产物构建
```

	动效开关: URL 加 `?nomotion` 或系统开启减动效偏好时, 页面退化为无动画静态呈现(视频停在海报帧)。

## 目录

| 路径 | 说明 |
| --- | --- |
| `assets/amazon/` | 从 Amazon 列表提取的原始素材归档(1600px 主图 / A+ / 官方视频 1080p) |
| `public/media/` | 站点实际引用的 Web 派生素材(微剪辑 mp4 / 静帧 / 海报) |
| `docs/VERIFICATION-REPORT.md` | 事实与素材验证报告(可核查的唯一来源清单) |
| `docs/SITE-PLAN.md` | 定位/结构/视觉方向/资产计划 |
| `docs/HIGGSFIELD-PROMPTS.md` | 预留的 Seedance 2.0 动效生成提示词(M1-M4, 未执行) |

## 真实性约束

	页面所有可验证声明(14 杯 / 2.1L / 12h 预约 / 4h 保温 / 3 档 70-80°C / 1050W / 4.6 星 27 评)均来自列表原文; 列表中互相矛盾的尺寸与重量数据已整体省略。页脚标注数据来源。
