<script setup lang="ts">
// 每篇文章末尾的收尾引导: 点 Star、去讨论区提问、装 Vibe Tutor
const repo = 'https://github.com/tmwgsicp/vibecoding-for-beginners'
</script>

<template>
  <div class="doc-cta">
    <p class="doc-cta-title">这篇有用的话</p>
    <p class="doc-cta-text">
      去 <a :href="repo" target="_blank" rel="noopener">GitHub 点个 Star</a>，更新了能第一时间看到；
      照着做卡住了，到 <a :href="`${repo}/discussions`" target="_blank" rel="noopener">讨论区</a> 提问，我会回。
      想边做边有人带，可以装 <a href="https://vibetutor.waytomaster.com" target="_blank" rel="noopener">Vibe Tutor</a>（免费）。
    </p>
  </div>
</template>

<style scoped>
.doc-cta {
  margin-top: 48px;
  padding: 16px 20px;
  border: 1px solid var(--vp-c-divider);
  border-left: 4px solid var(--vp-c-brand-1);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}
.doc-cta-title {
  margin: 0 0 6px;
  font-weight: 600;
}
.doc-cta-text {
  margin: 0;
  font-size: 14px;
  line-height: 1.8;
  color: var(--vp-c-text-2);
}
.doc-cta-text a {
  color: var(--vp-c-brand-1);
  font-weight: 500;
}
</style>
