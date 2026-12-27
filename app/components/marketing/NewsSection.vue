<!--
  Latest news callout shown on the homepage.
  Single-article preview today; scales to a small list when there are
  more. Source of truth for the listed article is the news index page;
  this component links there for the full set.
-->
<template>
  <section class="py-12 md:py-16 bg-neutral-50">
    <div class="max-w-4xl mx-auto px-4 md:px-8">
      <div class="flex items-baseline justify-between mb-6">
        <h2 class="text-2xl md:text-3xl font-bold text-neutral-900">
          {{ t.heading }}
        </h2>
        <NuxtLink
          :to="localePath('/news')"
          class="text-sm text-swiss-red hover:text-swiss-red-dark underline underline-offset-2 decoration-2 hover:underline-offset-4"
        >
          {{ t.allNews }}
        </NuxtLink>
      </div>

      <NuxtLink
        :to="localePath(`/news/${t.latest.slug}`)"
        class="group block p-6 md:p-8 bg-white border border-neutral-200 rounded-xl hover:border-swiss-red hover:shadow-lg transition-all"
      >
        <time
          :datetime="t.latest.date"
          class="text-sm text-neutral-500 mb-2 block"
        >
          {{ formatDate(t.latest.date) }}
        </time>
        <h3 class="text-xl md:text-2xl font-semibold text-neutral-900 group-hover:text-swiss-red transition-colors mb-2">
          {{ t.latest.title }}
        </h3>
        <p class="text-neutral-600">
          {{ t.latest.summary }}
        </p>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { locale } = useI18n()

// Per-locale content. Keep in sync with app/pages/news/index.vue.
const content = {
  en: {
    heading: 'From the team',
    allNews: 'All news →',
    latest: {
      slug: 'glossaries',
      title: 'Glossaries: Helvetra now uses your terms',
      summary:
        'Save your terms once in several languages, and every translation uses them. Made for Swiss terminology, where the same office has a different name in almost every canton.',
      date: '2026-12-27',
    },
  },
  de: {
    heading: 'Aus dem Team',
    allNews: 'Alle News →',
    latest: {
      slug: 'glossaries',
      title: 'Glossare: Helvetra verwendet jetzt Ihre Begriffe',
      summary:
        'Begriffe einmal in mehreren Sprachen erfassen, und jede Übersetzung verwendet sie. Gemacht für Schweizer Begriffe, bei denen dasselbe Amt in fast jedem Kanton anders heisst.',
      date: '2026-12-27',
    },
  },
  fr: {
    heading: "De l'équipe",
    allNews: "Toutes les actualités →",
    latest: {
      slug: 'glossaries',
      title: 'Glossaires : Helvetra utilise désormais vos termes',
      summary:
        'Saisissez vos termes une fois dans plusieurs langues, et chaque traduction les utilise. Conçu pour la terminologie suisse, où la même fonction porte un nom différent dans presque chaque canton.',
      date: '2026-12-27',
    },
  },
  it: {
    heading: 'Dal team',
    allNews: 'Tutte le notizie →',
    latest: {
      slug: 'glossaries',
      title: 'Glossari: Helvetra ora usa i tuoi termini',
      summary:
        'Inserisci i tuoi termini una volta in più lingue, e ogni traduzione li usa. Pensato per la terminologia svizzera, dove la stessa carica ha un nome diverso in quasi ogni cantone.',
      date: '2026-12-27',
    },
  },
} as const

const t = computed(() => content[locale.value as keyof typeof content] || content.en)

const dateLocaleMap: Record<string, string> = {
  en: 'en-GB',
  de: 'de-CH',
  fr: 'fr-CH',
  it: 'it-CH',
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString(dateLocaleMap[locale.value] || 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
</script>
