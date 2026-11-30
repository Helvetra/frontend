<!--
  News article: five new translation languages (Helvetra 1.7.0, 24 Nov 2026).
  Figures come from the FSO table "Die häufigsten Hauptsprachen der
  ständigen Wohnbevölkerung, 2010-2024" (su-d-01.08.01.01, Structural
  Survey 2024), downloaded and read on 2026-11-24. Same per-locale
  `content` object pattern as the other news articles.
-->
<template>
  <div>
    <ContentArticleLayout>
      <template #title>{{ t.title }}</template>
      <template #subtitle>{{ t.subtitle }}</template>

      <ContentProseSection id="whats-new" :title="t.s1.heading">
        <figure class="mb-10">
          <img
            src="/img/news/five-new-languages/key-visual.jpg"
            alt="The flags of Albania, Portugal, Spain, Croatia and Serbia under the headline 'Five new languages', with a greeting in each language."
            class="rounded-lg shadow my-6"
            width="1600"
            height="900"
          >
          <figcaption class="text-sm text-neutral-500 mt-2">{{ t.s1.caption }}</figcaption>
        </figure>
        <p>{{ t.s1.p1 }}</p>
        <p>{{ t.s1.p2 }}</p>
      </ContentProseSection>

      <ContentProseSection id="how-we-picked" :title="t.s2.heading">
        <p>{{ t.s2.intro }}</p>
        <ul>
          <li v-for="item in t.s2.items" :key="item" v-html="item" />
        </ul>
        <p>{{ t.s2.p1 }}</p>
        <p>{{ t.s2.p2 }}</p>
      </ContentProseSection>

      <ContentProseSection id="choices" :title="t.s3.heading">
        <p>{{ t.s3.p1 }}</p>
        <p>{{ t.s3.p2 }}</p>
        <p>{{ t.s3.p3 }}</p>
      </ContentProseSection>

      <ContentProseSection id="whats-next" :title="t.s4.heading">
        <p>{{ t.s4.p1 }}</p>
        <p v-html="t.s4.p2" />
      </ContentProseSection>

      <ContentProseSection id="resources" :title="t.resources.heading">
        <ul>
          <li v-for="item in t.resources.items" :key="item" v-html="item" />
        </ul>
      </ContentProseSection>

      <template #cta>
        <ContentArticleCTA :to="localePath('/')">
          <template #text>{{ t.cta.text }}</template>
          <template #button>{{ t.cta.button }}</template>
        </ContentArticleCTA>
      </template>
    </ContentArticleLayout>

    <MarketingNewsletterSection />
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath()
const { locale } = useI18n()
const { getArticleSchema, useJsonLd } = useSchemaOrg()

const MAIL = '<a href="mailto:gruezi@helvetra.ch">gruezi@helvetra.ch</a>'

const content = {
  en: {
    title: 'Helvetra now speaks Albanian, Portuguese, Spanish, Croatian and Serbian',
    subtitle:
      'Five new languages, picked by looking at which languages people in Switzerland actually live in. Here is how we chose them, and why more are on the way.',
    s1: {
      heading: 'Five new languages',
      caption: 'Albanian, Portuguese, Spanish, Croatian and Serbian: eleven languages in Helvetra in total.',
      p1: 'Since our last release, Helvetra translates to and from Albanian, Portuguese, Spanish, Croatian and Serbian, in any combination with German, Swiss German, French, Italian, Romansh and English. That makes eleven languages in total. They work on helvetra.ch and through the API today, and in the iOS app from version 1.2.',
      p2: 'Each new language comes with the formal or informal choice you already know from German, French and Italian: tú or usted in Spanish, tu or o senhor in Portuguese, ti or ju in Albanian, ti or Vi in Croatian and Serbian. Romansh gets the same choice too, ti or Vus.',
    },
    s2: {
      heading: 'How we picked them',
      intro: 'Helvetra is built for Switzerland, so we did not start from a list of the world\'s biggest languages. We started from the Federal Statistical Office (FSO). Every year its Structural Survey asks people living in Switzerland which languages they think in and know best, their "main languages", and each person can name up to three. In the 2024 survey, after German (61.1%), French (22.6%), Italian (7.8%) and English (6.5%), the most common main languages were:',
      items: [
        '<strong>Albanian:</strong> 3.4%, about 300,000 people',
        '<strong>Portuguese:</strong> 3.4%, about 300,000 people',
        '<strong>Spanish:</strong> 2.5%, about 220,000 people',
        '<strong>Serbian and Croatian:</strong> 2.1%, about 190,000 people',
      ],
      p1: 'These are the languages the FSO lists by name, right after the national languages and English. Everything else falls into one group of "other languages". To put the numbers in perspective: Albanian is the main language of almost eight times as many people as Romansh (0.4%), which Helvetra has supported from the start and always will.',
      p2: 'In other words, these are not exotic additions. They are languages spoken every day in Swiss schools, workplaces, families and neighbourhoods, often next to German, French or Italian. If you write to a colleague, a tenant, a parent at your children\'s school or a client, there is a good chance one of these languages is involved.',
    },
    s3: {
      heading: 'Choices we made along the way',
      p1: 'The FSO counts Serbian and Croatian as one group. A translator cannot do that: it has to write one standard or the other, with its own spelling and vocabulary. So Helvetra offers them as two languages. Croatian follows the Croatian standard. Serbian is written in the Latin alphabet, one of the two scripts Serbian uses alongside Cyrillic.',
      p2: 'For Portuguese, we chose the variant spoken in Portugal, whose community is one of the largest in Switzerland. For Spanish, Albanian, Croatian and Serbian, we use the standard written language.',
      p3: 'Before releasing, we tested every new language with real texts, formal and informal, and checked that automatic language detection tells them apart, including Croatian from Serbian. The translations come from Apertus, the same Swiss model as for every other language. They are new, though, and you know your language better than any test we can run. If a translation sounds off, use the thumbs down and tell us why.',
    },
    s4: {
      heading: 'More languages are coming',
      p1: 'These five are a first step, not the end of the list. Switzerland speaks many more languages, and we want Helvetra to keep up. We are already looking at the next ones.',
      p2: `Is there a language you need for your daily life or work in Switzerland? Write to us at ${MAIL} and tell us which one, and what you would use it for. Every request helps us decide what comes next.`,
    },
    resources: {
      heading: 'Resources',
      items: [
        'The figures: <a href="https://statistik.admin.ch/en/asset/36399478" target="_blank" rel="noopener">Most common main languages of the permanent resident population, 2010-2024</a> (FSO, Structural Survey)',
        'The model behind every translation: <a href="/news/apertus-1-5-what-it-means-for-helvetra">Helvetra moves to Apertus 1.5</a>',
      ],
    },
    cta: {
      text: 'Try the new languages, and tell us which one should come next.',
      button: 'Open Helvetra',
    },
    meta: {
      description:
        'Helvetra now translates Albanian, Portuguese, Spanish, Croatian and Serbian, with formal or informal address. We picked them from FSO data on the main languages spoken in Switzerland. More languages are coming.',
      ogDescription:
        'Five new languages in Helvetra, picked from FSO data on the languages people in Switzerland actually speak. More are on the way.',
    },
  },
  de: {
    title: `Helvetra spricht jetzt Albanisch, Portugiesisch, Spanisch, Kroatisch und Serbisch`,
    subtitle:
      `Fünf neue Sprachen, ausgewählt danach, in welchen Sprachen die Menschen in der Schweiz tatsächlich leben. So haben wir sie ausgewählt, und darum kommen weitere dazu.`,
    s1: {
      heading: `Fünf neue Sprachen`,
      caption: `Albanisch, Portugiesisch, Spanisch, Kroatisch und Serbisch: insgesamt elf Sprachen in Helvetra.`,
      p1: `Seit unserem letzten Release übersetzt Helvetra aus und in Albanisch, Portugiesisch, Spanisch, Kroatisch und Serbisch, in jeder Kombination mit Deutsch, Schweizerdeutsch, Französisch, Italienisch, Rätoromanisch und Englisch. Das sind insgesamt elf Sprachen. Sie funktionieren ab heute auf helvetra.ch und über die API, und in der iOS-App ab Version 1.2.`,
      p2: `Jede neue Sprache bietet die Wahl zwischen förmlicher und informeller Anrede, die Sie von Deutsch, Französisch und Italienisch kennen: tú oder usted auf Spanisch, tu oder o senhor auf Portugiesisch, ti oder ju auf Albanisch, ti oder Vi auf Kroatisch und Serbisch. Auch Rätoromanisch erhält diese Wahl, ti oder Vus.`,
    },
    s2: {
      heading: `Wie wir sie ausgewählt haben`,
      intro: `Helvetra ist für die Schweiz gebaut, deshalb haben wir nicht mit einer Liste der grössten Sprachen der Welt begonnen, sondern beim Bundesamt für Statistik (BFS). Seine Strukturerhebung fragt jedes Jahr die Menschen in der Schweiz, in welchen Sprachen sie denken und die sie am besten beherrschen, ihre «Hauptsprachen». Jede Person kann bis zu drei nennen. In der Erhebung 2024 waren nach Deutsch (61,1 %), Französisch (22,6 %), Italienisch (7,8 %) und Englisch (6,5 %) die häufigsten Hauptsprachen:`,
      items: [
        `<strong>Albanisch:</strong> 3,4 %, rund 300'000 Personen`,
        `<strong>Portugiesisch:</strong> 3,4 %, rund 300'000 Personen`,
        `<strong>Spanisch:</strong> 2,5 %, rund 220'000 Personen`,
        `<strong>Serbisch und Kroatisch:</strong> 2,1 %, rund 190'000 Personen`,
      ],
      p1: `Das sind die Sprachen, die das BFS gleich nach den Landessprachen und Englisch namentlich aufführt. Alle übrigen fallen in eine Gruppe «andere Sprachen». Zur Einordnung: Albanisch ist die Hauptsprache von fast achtmal so vielen Menschen wie Rätoromanisch (0,4 %), das Helvetra von Anfang an unterstützt und das auch immer wird.`,
      p2: `Mit anderen Worten: Das sind keine exotischen Ergänzungen. Es sind Sprachen, die jeden Tag in Schweizer Schulen, Betrieben, Familien und Quartieren gesprochen werden, oft neben Deutsch, Französisch oder Italienisch. Wenn Sie einer Kollegin, einem Mieter, einem Elternteil aus der Schule Ihrer Kinder oder einer Kundin schreiben, ist gut möglich, dass eine dieser Sprachen im Spiel ist.`,
    },
    s3: {
      heading: `Entscheide, die wir unterwegs getroffen haben`,
      p1: `Das BFS zählt Serbisch und Kroatisch als eine Gruppe. Ein Übersetzer kann das nicht: Er muss die eine oder die andere Standardsprache schreiben, mit eigener Rechtschreibung und eigenem Wortschatz. Deshalb bietet Helvetra sie als zwei Sprachen an. Kroatisch folgt dem kroatischen Standard. Serbisch wird in lateinischer Schrift geschrieben, einer der beiden Schriften des Serbischen neben der kyrillischen.`,
      p2: `Bei Portugiesisch haben wir uns für die Variante aus Portugal entschieden, dessen Gemeinschaft zu den grössten in der Schweiz gehört. Für Spanisch, Albanisch, Kroatisch und Serbisch verwenden wir die Standardschriftsprache.`,
      p3: `Vor dem Release haben wir jede neue Sprache mit echten Texten getestet, förmlich und informell, und geprüft, dass die automatische Spracherkennung sie auseinanderhält, auch Kroatisch und Serbisch. Die Übersetzungen kommen von Apertus, demselben Schweizer Modell wie bei allen anderen Sprachen. Sie sind aber neu, und Sie kennen Ihre Sprache besser als jeder Test, den wir machen können. Wenn eine Übersetzung schief klingt, nutzen Sie den Daumen runter und sagen Sie uns, warum.`,
    },
    s4: {
      heading: `Weitere Sprachen folgen`,
      p1: `Diese fünf sind ein erster Schritt, nicht das Ende der Liste. In der Schweiz werden viele weitere Sprachen gesprochen, und Helvetra soll mithalten. Wir schauen uns die nächsten bereits an.`,
      p2: `Gibt es eine Sprache, die Sie im Alltag oder bei der Arbeit in der Schweiz brauchen? Schreiben Sie uns an ${MAIL}, welche es ist und wofür Sie sie nutzen würden. Jede Anfrage hilft uns zu entscheiden, was als Nächstes kommt.`,
    },
    resources: {
      heading: `Ressourcen`,
      items: [
        `Die Zahlen: <a href="https://statistik.admin.ch/de/asset/36399478" target="_blank" rel="noopener">Die häufigsten Hauptsprachen der ständigen Wohnbevölkerung, 2010-2024</a> (BFS, Strukturerhebung)`,
        `Das Modell hinter jeder Übersetzung: <a href="/de/news/apertus-1-5-what-it-means-for-helvetra">Helvetra wechselt zu Apertus 1.5</a>`,
      ],
    },
    cta: {
      text: `Probieren Sie die neuen Sprachen aus, und sagen Sie uns, welche als Nächstes kommen soll.`,
      button: `Helvetra öffnen`,
    },
    meta: {
      description:
        `Helvetra übersetzt jetzt Albanisch, Portugiesisch, Spanisch, Kroatisch und Serbisch, mit förmlicher oder informeller Anrede. Ausgewählt nach BFS-Daten zu den Hauptsprachen in der Schweiz. Weitere Sprachen folgen.`,
      ogDescription:
        `Fünf neue Sprachen in Helvetra, ausgewählt nach BFS-Daten zu den Sprachen, die in der Schweiz tatsächlich gesprochen werden. Weitere folgen.`,
    },
  },
  fr: {
    title: `Helvetra parle désormais albanais, portugais, espagnol, croate et serbe`,
    subtitle:
      `Cinq nouvelles langues, choisies en regardant dans quelles langues vivent réellement les personnes en Suisse. Voici comment nous les avons choisies, et pourquoi d'autres arrivent.`,
    s1: {
      heading: `Cinq nouvelles langues`,
      caption: `Albanais, portugais, espagnol, croate et serbe : onze langues au total dans Helvetra.`,
      p1: `Depuis notre dernière version, Helvetra traduit depuis et vers l'albanais, le portugais, l'espagnol, le croate et le serbe, dans toutes les combinaisons avec l'allemand, le suisse allemand, le français, l'italien, le romanche et l'anglais. Cela fait onze langues au total. Elles fonctionnent dès aujourd'hui sur helvetra.ch et via l'API, et dans l'app iOS à partir de la version 1.2.`,
      p2: `Chaque nouvelle langue offre le choix entre vouvoiement et tutoiement que vous connaissez déjà pour l'allemand, le français et l'italien : tú ou usted en espagnol, tu ou o senhor en portugais, ti ou ju en albanais, ti ou Vi en croate et en serbe. Le romanche reçoit aussi ce choix, ti ou Vus.`,
    },
    s2: {
      heading: `Comment nous les avons choisies`,
      intro: `Helvetra est conçu pour la Suisse, nous ne sommes donc pas partis d'une liste des plus grandes langues du monde, mais de l'Office fédéral de la statistique (OFS). Chaque année, son relevé structurel demande aux personnes vivant en Suisse dans quelles langues elles pensent et lesquelles elles maîtrisent le mieux, leurs « langues principales ». Chacune peut en indiquer jusqu'à trois. Dans le relevé 2024, après l'allemand (61,1 %), le français (22,6 %), l'italien (7,8 %) et l'anglais (6,5 %), les langues principales les plus fréquentes étaient :`,
      items: [
        `<strong>Albanais :</strong> 3,4 %, environ 300 000 personnes`,
        `<strong>Portugais :</strong> 3,4 %, environ 300 000 personnes`,
        `<strong>Espagnol :</strong> 2,5 %, environ 220 000 personnes`,
        `<strong>Serbe et croate :</strong> 2,1 %, environ 190 000 personnes`,
      ],
      p1: `Ce sont les langues que l'OFS cite nommément, juste après les langues nationales et l'anglais. Toutes les autres sont regroupées sous « autres langues ». Pour donner un ordre de grandeur : l'albanais est la langue principale de près de huit fois plus de personnes que le romanche (0,4 %), que Helvetra prend en charge depuis le début et prendra toujours en charge.`,
      p2: `Autrement dit, ce ne sont pas des ajouts exotiques. Ce sont des langues parlées chaque jour dans les écoles, les entreprises, les familles et les quartiers suisses, souvent à côté de l'allemand, du français ou de l'italien. Quand vous écrivez à un·e collègue, un·e locataire, un parent de l'école de vos enfants ou un·e client·e, il y a de bonnes chances que l'une de ces langues soit en jeu.`,
    },
    s3: {
      heading: `Les choix que nous avons faits en route`,
      p1: `L'OFS compte le serbe et le croate comme un seul groupe. Un traducteur ne peut pas faire cela : il doit écrire l'un ou l'autre standard, avec sa propre orthographe et son propre vocabulaire. Helvetra les propose donc comme deux langues. Le croate suit le standard croate. Le serbe est écrit en alphabet latin, l'une des deux écritures du serbe avec le cyrillique.`,
      p2: `Pour le portugais, nous avons choisi la variante du Portugal, dont la communauté est l'une des plus grandes de Suisse. Pour l'espagnol, l'albanais, le croate et le serbe, nous utilisons la langue écrite standard.`,
      p3: `Avant la mise en ligne, nous avons testé chaque nouvelle langue avec de vrais textes, en vouvoiement et en tutoiement, et vérifié que la détection automatique de la langue les distingue, y compris le croate du serbe. Les traductions viennent d'Apertus, le même modèle suisse que pour toutes les autres langues. Elles sont toutefois nouvelles, et vous connaissez votre langue mieux que n'importe quel test que nous pourrions faire. Si une traduction sonne faux, utilisez le pouce vers le bas et dites-nous pourquoi.`,
    },
    s4: {
      heading: `D'autres langues arrivent`,
      p1: `Ces cinq langues sont une première étape, pas la fin de la liste. On parle bien d'autres langues en Suisse, et nous voulons que Helvetra suive. Nous regardons déjà les prochaines.`,
      p2: `Y a-t-il une langue dont vous avez besoin au quotidien ou au travail en Suisse ? Écrivez-nous à ${MAIL} pour nous dire laquelle, et à quoi elle vous servirait. Chaque demande nous aide à décider de la suite.`,
    },
    resources: {
      heading: `Ressources`,
      items: [
        `Les chiffres : <a href="https://statistik.admin.ch/fr/asset/36399478" target="_blank" rel="noopener">Les langues principales les plus fréquentes de la population résidante permanente, 2010-2024</a> (OFS, relevé structurel)`,
        `Le modèle derrière chaque traduction : <a href="/fr/news/apertus-1-5-what-it-means-for-helvetra">Helvetra passe à Apertus 1.5</a>`,
      ],
    },
    cta: {
      text: `Essayez les nouvelles langues, et dites-nous laquelle devrait suivre.`,
      button: `Ouvrir Helvetra`,
    },
    meta: {
      description:
        `Helvetra traduit désormais l'albanais, le portugais, l'espagnol, le croate et le serbe, avec vouvoiement ou tutoiement. Choisies d'après les données de l'OFS sur les langues principales en Suisse. D'autres langues arrivent.`,
      ogDescription:
        `Cinq nouvelles langues dans Helvetra, choisies d'après les données de l'OFS sur les langues réellement parlées en Suisse. D'autres arrivent.`,
    },
  },
  it: {
    title: `Helvetra ora parla albanese, portoghese, spagnolo, croato e serbo`,
    subtitle:
      `Cinque nuove lingue, scelte guardando in quali lingue vivono davvero le persone in Svizzera. Ecco come le abbiamo scelte, e perché ne arriveranno altre.`,
    s1: {
      heading: `Cinque nuove lingue`,
      caption: `Albanese, portoghese, spagnolo, croato e serbo: in totale undici lingue in Helvetra.`,
      p1: `Dal nostro ultimo rilascio, Helvetra traduce da e verso albanese, portoghese, spagnolo, croato e serbo, in qualsiasi combinazione con tedesco, svizzero tedesco, francese, italiano, romancio e inglese. In totale sono undici lingue. Funzionano da oggi su helvetra.ch e tramite l'API, e nell'app iOS dalla versione 1.2.`,
      p2: `Ogni nuova lingua offre la scelta tra forma di cortesia e forma informale che conosci già per tedesco, francese e italiano: tú o usted in spagnolo, tu o o senhor in portoghese, ti o ju in albanese, ti o Vi in croato e serbo. Anche il romancio riceve questa scelta, ti o Vus.`,
    },
    s2: {
      heading: `Come le abbiamo scelte`,
      intro: `Helvetra è costruito per la Svizzera, quindi non siamo partiti da una lista delle lingue più grandi del mondo, ma dall'Ufficio federale di statistica (UST). Ogni anno la sua rilevazione strutturale chiede alle persone che vivono in Svizzera in quali lingue pensano e quali padroneggiano meglio, le loro «lingue principali». Ognuno può indicarne fino a tre. Nella rilevazione 2024, dopo tedesco (61,1%), francese (22,6%), italiano (7,8%) e inglese (6,5%), le lingue principali più frequenti erano:`,
      items: [
        `<strong>Albanese:</strong> 3,4%, circa 300'000 persone`,
        `<strong>Portoghese:</strong> 3,4%, circa 300'000 persone`,
        `<strong>Spagnolo:</strong> 2,5%, circa 220'000 persone`,
        `<strong>Serbo e croato:</strong> 2,1%, circa 190'000 persone`,
      ],
      p1: `Sono le lingue che l'UST elenca per nome, subito dopo le lingue nazionali e l'inglese. Tutte le altre rientrano in un unico gruppo di «altre lingue». Per dare un'idea: l'albanese è la lingua principale di quasi otto volte più persone del romancio (0,4%), che Helvetra supporta fin dall'inizio e supporterà sempre.`,
      p2: `In altre parole, non sono aggiunte esotiche. Sono lingue parlate ogni giorno nelle scuole, nelle aziende, nelle famiglie e nei quartieri svizzeri, spesso accanto a tedesco, francese o italiano. Quando scrivi a un collega, a un inquilino, a un genitore della scuola dei tuoi figli o a un cliente, è probabile che una di queste lingue sia in gioco.`,
    },
    s3: {
      heading: `Le scelte che abbiamo fatto lungo il percorso`,
      p1: `L'UST conta serbo e croato come un unico gruppo. Un traduttore non può farlo: deve scrivere l'uno o l'altro standard, con la propria ortografia e il proprio lessico. Per questo Helvetra li offre come due lingue. Il croato segue lo standard croato. Il serbo è scritto in alfabeto latino, una delle due scritture del serbo accanto al cirillico.`,
      p2: `Per il portoghese abbiamo scelto la variante del Portogallo, la cui comunità è tra le più grandi in Svizzera. Per spagnolo, albanese, croato e serbo usiamo la lingua scritta standard.`,
      p3: `Prima del rilascio abbiamo testato ogni nuova lingua con testi reali, in forma di cortesia e informale, e verificato che il riconoscimento automatico della lingua le distingua, anche il croato dal serbo. Le traduzioni vengono da Apertus, lo stesso modello svizzero di tutte le altre lingue. Sono però nuove, e tu conosci la tua lingua meglio di qualsiasi test che possiamo fare. Se una traduzione suona strana, usa il pollice in giù e dicci perché.`,
    },
    s4: {
      heading: `Arriveranno altre lingue`,
      p1: `Queste cinque sono un primo passo, non la fine della lista. In Svizzera si parlano molte altre lingue, e vogliamo che Helvetra stia al passo. Stiamo già guardando alle prossime.`,
      p2: `C'è una lingua di cui hai bisogno nella vita quotidiana o al lavoro in Svizzera? Scrivici a ${MAIL} per dirci quale, e per cosa la useresti. Ogni richiesta ci aiuta a decidere cosa viene dopo.`,
    },
    resources: {
      heading: `Risorse`,
      items: [
        `I dati: <a href="https://statistik.admin.ch/it/asset/36399478" target="_blank" rel="noopener">Le lingue principali più frequenti della popolazione residente permanente, 2010-2024</a> (UST, rilevazione strutturale)`,
        `Il modello dietro ogni traduzione: <a href="/it/news/apertus-1-5-what-it-means-for-helvetra">Helvetra passa ad Apertus 1.5</a>`,
      ],
    },
    cta: {
      text: `Prova le nuove lingue, e dicci quale dovrebbe arrivare dopo.`,
      button: `Apri Helvetra`,
    },
    meta: {
      description:
        `Helvetra ora traduce albanese, portoghese, spagnolo, croato e serbo, con forma di cortesia o informale. Scelte in base ai dati dell'UST sulle lingue principali in Svizzera. Arriveranno altre lingue.`,
      ogDescription:
        `Cinque nuove lingue in Helvetra, scelte in base ai dati dell'UST sulle lingue davvero parlate in Svizzera. Ne arriveranno altre.`,
    },
  },
} as const

const t = computed(() => content[locale.value as keyof typeof content] || content.en)

const canonical = computed(() => {
  const path = '/news/five-new-languages'
  return locale.value === 'en'
    ? `https://helvetra.ch${path}`
    : `https://helvetra.ch/${locale.value}${path}`
})

const ogImageUrl = 'https://helvetra.ch/img/news/five-new-languages/og.jpg'

useJsonLd(getArticleSchema({
  headline: t.value.title,
  description: t.value.subtitle,
  datePublished: '2026-11-30',
  dateModified: '2026-11-30',
  image: ogImageUrl,
}))

useHead(() => ({
  title: t.value.title,
  link: [{ rel: 'canonical', href: canonical.value }],
  meta: [
    { name: 'description', content: t.value.meta.description },
    { property: 'og:type', content: 'article' },
    { property: 'og:title', content: t.value.title },
    { property: 'og:url', content: canonical.value },
    { property: 'og:image', content: ogImageUrl },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: t.value.title },
    { property: 'article:published_time', content: '2026-11-30' },
    { property: 'article:section', content: 'News' },
    { property: 'article:tag', content: 'Languages' },
    { property: 'article:tag', content: 'Switzerland' },
    { property: 'article:tag', content: 'Release' },
    { property: 'og:description', content: t.value.meta.ogDescription },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: t.value.title },
    { name: 'twitter:image', content: ogImageUrl },
  ],
}))
</script>
