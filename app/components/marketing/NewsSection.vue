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
      slug: 'five-new-languages',
      title: "Helvetra now speaks Albanian, Portuguese, Spanish, Croatian and Serbian",
      summary:
        "Five new languages, picked by looking at which languages people in Switzerland actually live in. How we chose them, and why more are on the way.",
      date: '2026-11-30',
    },
  },
  de: {
    heading: 'Aus dem Team',
    allNews: 'Alle News →',
    latest: {
      slug: 'five-new-languages',
      title: "Helvetra spricht jetzt Albanisch, Portugiesisch, Spanisch, Kroatisch und Serbisch",
      summary:
        "Fünf neue Sprachen, ausgewählt danach, in welchen Sprachen die Menschen in der Schweiz tatsächlich leben. Wie wir sie ausgewählt haben, und warum weitere folgen.",
      date: '2026-11-30',
    },
  },
  fr: {
    heading: "De l'équipe",
    allNews: "Toutes les actualités →",
    latest: {
      slug: 'five-new-languages',
      title: "Helvetra parle désormais albanais, portugais, espagnol, croate et serbe",
      summary:
        "Cinq nouvelles langues, choisies en regardant dans quelles langues vivent réellement les personnes en Suisse. Comment nous les avons choisies, et pourquoi d'autres arrivent.",
      date: '2026-11-30',
    },
  },
  it: {
    heading: 'Dal team',
    allNews: 'Tutte le notizie →',
    latest: {
      slug: 'five-new-languages',
      title: "Helvetra ora parla albanese, portoghese, spagnolo, croato e serbo",
      summary:
        "Cinque nuove lingue, scelte guardando in quali lingue vivono davvero le persone in Svizzera. Come le abbiamo scelte, e perché ne arriveranno altre.",
      date: '2026-11-30',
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
