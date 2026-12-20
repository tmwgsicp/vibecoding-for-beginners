import { defineConfig, type HeadConfig } from 'vitepress'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const SITE = 'https://vibecoding.waytomaster.com'
const SITE_NAME = 'Vibe Coding 新手指南'
const SITE_DESC = '不会编程也能用 AI 做出能上线、能收费的完整产品：14 章方法论、7 个常见坑、一个真实 SaaS 从 0 到上线的完整拆解。完全开源免费。'

/** 页面地址(和 sitemap 一致, 带 .html) */
function pageUrl(relativePath: string): string {
  const path = relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html')
  return `${SITE}/${path}`
}

/** 没写 description 的页面取正文第一段当摘要(搜索结果和分享卡片用), 不用全站同一句 */
function firstParagraph(file: string): string {
  let src: string
  try {
    src = readFileSync(file, 'utf-8')
  } catch {
    return ''
  }
  src = src.replace(/\r/g, '').replace(/^---[\s\S]*?\n---\n/, '').replace(/```[\s\S]*?```/g, '').replace(/<!--[\s\S]*?-->/g, '')
  for (const block of src.split(/\n\s*\n/)) {
    const lines = block.split('\n').map((l) => l.trim()).filter((l) => l && !/^(#|<|:::|!\[|\||---|\*\*\*|- \[)/.test(l))
    const text = lines
      .join(' ')
      .replace(/^>\s*/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_`>]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    // 「2026 年 10 月更新: …」这类改版说明不当摘要
    if (/^\d{4} 年.{0,8}更新/.test(text)) continue
    if (text.length >= 20) return text.length > 120 ? text.slice(0, 118) + '…' : text
  }
  return ''
}

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: SITE_NAME,
  description: SITE_DESC,
  
  lang: 'zh-CN',
  
  // 忽略死链检查(开发中的文档可能有未完成的链接)
  ignoreDeadLinks: true,
  
  // Docker 构建环境无 git，关闭 lastUpdated
  lastUpdated: false,

  // 内部写作计划不作为公开页面发布
  // 目录 README 是给 GitHub 浏览用的, 和同目录 index.md 重复, 不进网站
  srcExclude: ['**/_*.md', '**/README.md'],

  transformPageData(pageData, { siteConfig }) {
    if (!pageData.frontmatter.description && pageData.relativePath !== 'index.md') {
      const d = firstParagraph(join(siteConfig.srcDir, pageData.relativePath))
      if (d) pageData.description = d
    }
  },

  // 每页的规范地址、分享卡片和结构化数据
  transformHead({ pageData, title, description }) {
    if (pageData.isNotFound) return []
    const url = pageUrl(pageData.relativePath)
    const isHome = pageData.relativePath === 'index.md'
    const ld = isHome
      ? { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: `${SITE}/`, description: SITE_DESC, inLanguage: 'zh-CN' }
      : {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: pageData.title || title,
          description,
          url,
          inLanguage: 'zh-CN',
          isAccessibleForFree: true,
          author: { '@type': 'Person', name: 'tmwgsicp', url: 'https://github.com/tmwgsicp' },
          isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE}/` },
        }
    const head: HeadConfig[] = [
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: url }],
      ['script', { type: 'application/ld+json' }, JSON.stringify(ld)],
    ]
    return head
  },
  
  // 网站图标和元信息
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: '48x48' }],
    ['link', { rel: 'icon', href: '/logo.svg', type: 'image/svg+xml' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
    ['meta', { name: 'theme-color', content: '#5f67ee' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: SITE_NAME }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { property: 'og:image', content: `${SITE}/og-image.png` }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: `${SITE}/og-image.png` }],
    ['script', { 
      defer: true, 
      src: 'https://static.cloudflareinsights.com/beacon.min.js',
      'data-cf-beacon': '{"token": "44903e83c2b54c999bbec61c1a007966"}'
    }],
    // 访问统计（全产品共用的 Umami，后台 stats.waytomaster.com）。data-domains 限定只统计正式域名，本地预览不上报。
    ['script', {
      defer: true,
      src: 'https://stats.waytomaster.com/s.js',
      'data-website-id': '3edd70c6-e6dc-4db8-98de-c89b71bab2ee',
      'data-domains': 'vibecoding.waytomaster.com'
    }],
  ],
  
  // 主题配置
  themeConfig: {
    // 网站Logo
    logo: '/logo.svg',
    
    // 导航栏
    nav: [
      { text: '首页', link: '/' },
      { text: '教程', link: '/guide/' },
      { text: '关于作者', link: '/author/about' },
      { text: '常见问题', link: '/community/faq' },
      { 
        text: '更多', 
        items: [
          { text: '作品展示', link: '/showcase/' },
          { text: '版权声明', link: '/community/copyright' }
        ]
      }
    ],
    
    // 侧边栏
    sidebar: {
      '/guide/': [
        {
          text: '开始',
          items: [
            { text: '介绍', link: '/guide/' },
            { text: '快速开始', link: '/guide/getting-started' }
          ]
        },
        {
          text: '方法论',
          collapsed: false,
          items: [
            { text: '方法论介绍', link: '/guide/01-methodology/' },
            { text: '发现值得做的问题', link: '/guide/01-methodology/01-finding-problems' },
            { text: '需求验证', link: '/guide/01-methodology/02-validating-needs' },
            { text: '定义MVP', link: '/guide/01-methodology/03-defining-mvp' },
            { text: '技术栈科普', link: '/guide/01-methodology/04-tech-stack-intro' },
            { text: '技术决策', link: '/guide/01-methodology/05-tech-decisions' },
            { text: '环境搭建', link: '/guide/01-methodology/06-setup-environment' },
            { text: 'AI协作技巧', link: '/guide/01-methodology/07-ai-collaboration' },
            { text: '理解AI写的代码', link: '/guide/01-methodology/08-understanding-code' },
            { text: '测试策略', link: '/guide/01-methodology/09-testing-strategy' },
            { text: '架构设计', link: '/guide/01-methodology/10-architecture-design' },
            { text: '部署上线完整指南', link: '/guide/01-methodology/11-deployment-guide' },
            { text: '问题解决', link: '/guide/01-methodology/12-problem-solving' },
            { text: 'Git和开源', link: '/guide/01-methodology/13-git-and-opensource' },
            { text: '迭代方法', link: '/guide/01-methodology/14-iteration-methods' }
          ]
        },
        {
          text: '常见错误',
          collapsed: true,
          items: [
            { text: '常见错误介绍', link: '/guide/02-pitfalls/' },
            { text: '追求完美', link: '/guide/02-pitfalls/01-perfectionism' },
            { text: '过度依赖AI', link: '/guide/02-pitfalls/02-over-relying-on-ai' },
            { text: '不重视测试', link: '/guide/02-pitfalls/03-ignoring-tests' },
            { text: '技术选型错误', link: '/guide/02-pitfalls/04-wrong-tech-stack' },
            { text: '闭门造车', link: '/guide/02-pitfalls/05-building-in-isolation' },
            { text: '开源协议问题', link: '/guide/02-pitfalls/06-license-issues' },
            { text: '过度配置工具', link: '/guide/02-pitfalls/07-over-configuring-tools' }
          ]
        },
        {
          text: '真实案例',
          collapsed: true,
          items: [
            { text: '案例介绍', link: '/guide/03-case-study/' },
            { 
              text: 'AI News RSS 项目',
              link: '/guide/03-case-study/ainews-rss/00-overview',
              items: [
                { text: '项目概览', link: '/guide/03-case-study/ainews-rss/00-overview' },
                { text: '为什么做这个项目', link: '/guide/03-case-study/ainews-rss/01-why' },
                { text: '需求分析和MVP定义', link: '/guide/03-case-study/ainews-rss/02-requirements' },
                { text: '技术选型', link: '/guide/03-case-study/ainews-rss/03-tech-decisions' },
                { text: '架构设计', link: '/guide/03-case-study/ainews-rss/04-architecture' },
                { text: '核心功能实现', link: '/guide/03-case-study/ainews-rss/05-implementation' },
                { text: '测试和调试', link: '/guide/03-case-study/ainews-rss/06-testing' },
                { text: '部署上线+开源', link: '/guide/03-case-study/ainews-rss/07-deployment' },
                { text: 'SaaS版要多做什么', link: '/guide/03-case-study/ainews-rss/08-saas-overview' },
                { text: '用户体系', link: '/guide/03-case-study/ainews-rss/09-user-system' },
                { text: '支付逻辑', link: '/guide/03-case-study/ainews-rss/10-payment' },
                { text: '防薅羊毛', link: '/guide/03-case-study/ainews-rss/11-anti-abuse' },
                { text: 'SaaS部署', link: '/guide/03-case-study/ainews-rss/12-deployment-saas' },
                { text: '经验总结', link: '/guide/03-case-study/ainews-rss/13-lessons-learned' }
              ]
            }
          ]
        },
        {
          text: '工具和技巧',
          items: [
            { text: '用一张参考图验证图像交付', link: '/guide/05-tools/reference-image-prototype' }
          ]
        }
      ],
      
      '/community/': [
        {
          text: '常见问题',
          items: [
            { text: '常见问题', link: '/community/faq' }
          ]
        }
      ],
      
      '/showcase/': [
        {
          text: '作品展示',
          items: [
            { text: '所有作品', link: '/showcase/' },
            { text: '提交作品', link: '/showcase/TEMPLATE' }
          ]
        }
      ],
      
      '/author/': [
        {
          text: '关于作者',
          items: [
            { text: '个人介绍', link: '/author/about' }
          ]
        }
      ]
    },
    
    // 社交链接
    socialLinks: [
      { icon: 'github', link: 'https://github.com/tmwgsicp/vibecoding-for-beginners' }
    ],
    
  // 页脚
  footer: {
    message: '内容采用 <a href="https://github.com/tmwgsicp/vibecoding-for-beginners/blob/main/LICENSE" target="_blank">AGPL-3.0 License</a> 开源 | <a href="/community/copyright">版权声明</a>',
    copyright: 'Copyright © 2026-present tmwgsicp | 仅在 <a href="https://github.com/tmwgsicp/vibecoding-for-beginners" target="_blank">GitHub</a> 发布'
  },
    
    // 搜索
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档'
          },
          modal: {
            noResultsText: '无法找到相关结果',
            resetButtonTitle: '清除查询条件',
            footer: {
              selectText: '选择',
              navigateText: '切换'
            }
          }
        }
      }
    },
    
    
    // 最后更新时间
    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'short'
      }
    },
    
    // 文档页脚的上一页/下一页链接
    docFooter: {
      prev: '上一页',
      next: '下一页'
    },
    
    // 外链图标
    externalLinkIcon: true,
    
    // 大纲显示级别
    outline: {
      level: [2, 3],
      label: '页面导航'
    },
    
    // 返回顶部
    returnToTopLabel: '返回顶部',
    
    // 浅色/深色模式切换
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    
    // 侧边栏菜单标签
    sidebarMenuLabel: '菜单',
  },
  
  // Markdown配置
  markdown: {
    lineNumbers: true, // 代码块显示行号
    
    // 代码块主题
    theme: {
      light: 'github-light',
      dark: 'github-dark'
    }
  },
  
  // 站点地图
  sitemap: {
    hostname: SITE,
    // 投稿模板和还没内容的「动手实践」不提交收录
    transformItems: (items) => items.filter((i) => !/showcase\/TEMPLATE|guide\/04-practice/.test(i.url))
  }
})
