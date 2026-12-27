<!--
  News article: personal glossaries (Helvetra 1.9.0, 27 Dec 2026).
  The two translations of the example sentence are real Helvetra output from
  27 Dec 2026, with and without the glossary. Office names come from the
  Historical Dictionary of Switzerland (articles "Kantonsregierungen" and
  "Gemeindepräsident"), the meaning of "Syndikus" from the Duden; all read on
  2026-12-27. Same per-locale `content` object pattern as the other articles.
-->
<template>
  <div>
    <ContentArticleLayout>
      <template #title>{{ t.title }}</template>
      <template #subtitle>{{ t.subtitle }}</template>

      <ContentProseSection id="the-problem" :title="t.s1.heading">
        <p v-html="t.s1.p1" />
        <p>{{ t.s1.p2 }}</p>
      </ContentProseSection>

      <ContentProseSection id="your-glossary" :title="t.s2.heading">
        <p v-html="t.s2.p1" />
        <figure class="mb-10">
          <img
            src="/img/news/glossaries/translator.jpg"
            alt="The Helvetra translator turning a French sentence into German. Under the language bar, the glossary shows three applied terms, among them Conseil d'État to Regierungsrat."
            class="rounded-lg shadow my-6"
            width="1600"
            height="742"
            loading="lazy"
          >
          <figcaption class="text-sm text-neutral-500 mt-2">{{ t.s2.caption1 }}</figcaption>
        </figure>
        <p>{{ t.s2.p2 }}</p>
        <figure class="mb-10">
          <img
            src="/img/news/glossaries/panel.jpg"
            alt="The glossary panel next to the translator, listing the terms applied to the text and four entries in German, French and Italian."
            class="rounded-lg shadow my-6"
            width="1600"
            height="844"
            loading="lazy"
          >
          <figcaption class="text-sm text-neutral-500 mt-2">{{ t.s2.caption2 }}</figcaption>
        </figure>
      </ContentProseSection>

      <ContentProseSection id="privacy" :title="t.s3.heading">
        <p>{{ t.s3.p1 }}</p>
        <p>{{ t.s3.p2 }}</p>
      </ContentProseSection>

      <ContentProseSection id="plans" :title="t.s4.heading">
        <p>{{ t.s4.p1 }}</p>
        <p>{{ t.s4.p2 }}</p>
      </ContentProseSection>

      <ContentProseSection id="whats-next" :title="t.s5.heading">
        <p>{{ t.s5.p1 }}</p>
        <p v-html="t.s5.p2" />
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
    title: 'Glossaries: Helvetra now uses your terms',
    subtitle:
      'Save the words that matter to you once, in the languages you work in, and every translation uses them. Made for a country where the same office has a different name in almost every canton.',
    s1: {
      heading: 'The syndic of Lausanne is not a company lawyer',
      p1: 'Take a simple French sentence: <em>«Le Conseil d\'État a reçu le syndic de Lausanne pour parler des primes de caisse maladie.»</em> Translated into German without any help, Helvetra wrote: <em>«Der Staatsrat hat den Syndikus von Lausanne empfangen.»</em> In German, a <em>Syndikus</em> is the in-house lawyer of a large company or association, not the head of a commune. And <em>Staatsrat</em> is the name used in Valais, while a reader in Zurich or Bern expects <em>Regierungsrat</em>.',
      p2: 'This is not really the model\'s fault. In Switzerland, the same office has different names depending on the canton and the language. The Historical Dictionary of Switzerland lists Regierungsrat, Staatsrat, Conseil d\'État and Consiglio di Stato for cantonal governments. The head of a commune is usually a Gemeindepräsident or a Gemeindeammann in German, a syndic in Vaud and Fribourg, a maire in Geneva and the Jura, and a sindaco in Ticino. Which word is right depends on who you are writing for, and only you know that.',
    },
    s2: {
      heading: 'Your glossary',
      p1: 'From today, you can save these terms in a glossary. Enter a term once in the languages you need, for example <strong>Regierungsrat</strong>, <strong>Conseil d\'État</strong> and <strong>Consiglio di Stato</strong>, and Helvetra uses it wherever it appears in your text, in every direction between those languages. With a glossary, the same sentence becomes: <em>«Der Regierungsrat hat den Gemeindepräsidenten von Lausanne empfangen, um über die Krankenkassenprämien zu sprechen.»</em>',
      caption1: 'The translator shows which glossary terms it applied to the text.',
      p2: 'Names and brands can be kept exactly as written in every language. Terms are recognised in other grammatical forms and even with a small typo, and a switch turns the glossary off for a single text. You manage everything in a panel next to the translator, and you can import or export the whole list as a CSV file.',
      caption2: 'The glossary panel: the terms used in this text at the top, the whole glossary below.',
    },
    s3: {
      heading: 'What we store, and what we do not',
      p1: 'Helvetra has never stored your texts or your translations, and that does not change. The glossary is the first thing you write that we keep: it is saved with your account until you delete it, so that you do not have to enter it again every time.',
      p2: 'When you translate, only the entries whose terms appear in your text are sent along with it to the model, never the whole glossary. Like every translation, this happens in Switzerland.',
    },
    s4: {
      heading: 'Plans, the API and Swiss German',
      p1: 'Basic includes 5 entries, enough to try it with your most important terms. Helvetra+ includes 10,000. The same glossary works in the API, also with 10,000 entries: developers manage it through the glossary endpoints, and each translation reports which terms it applied.',
      p2: 'Swiss German is included as a beta. The terms are used, but the sentence around them sometimes drifts toward Standard German. We are working on it.',
    },
    s5: {
      heading: 'What comes next',
      p1: 'The glossary comes to the iOS app next. After that, we want to make adding a term quicker, by selecting a word directly in a translation.',
      p2: `Which terms do you need Helvetra to get right? Write to us at ${MAIL}. Every example helps us improve the glossary.`,
    },
    resources: {
      heading: 'Resources',
      items: [
        'Questions and answers: <a href="/faq">Helvetra FAQ</a>',
        'For developers: <a href="/developers/docs">API documentation</a>, section Glossary',
        'Names of cantonal governments: <a href="https://hls-dhs-dss.ch/de/articles/010243/" target="_blank" rel="noopener">Kantonsregierungen</a> (Historical Dictionary of Switzerland, in German)',
        'Names of the head of a commune: <a href="https://hls-dhs-dss.ch/de/articles/027477/" target="_blank" rel="noopener">Gemeindepräsident</a> (Historical Dictionary of Switzerland, in German)',
        'The meaning of Syndikus: <a href="https://www.duden.de/rechtschreibung/Syndikus" target="_blank" rel="noopener">Duden</a> (in German)',
      ],
    },
    cta: {
      text: 'Create your glossary and translate with your own terms.',
      button: 'Open Helvetra',
    },
    meta: {
      description:
        'Helvetra now has glossaries: save your terms once in several languages, and every translation uses them. Built for Swiss terminology that changes from canton to canton. 5 entries on Basic, 10,000 on Helvetra+ and in the API.',
      ogDescription:
        'Save your terms once, and every translation uses them. Glossaries in Helvetra, made for Swiss terminology.',
    },
  },
  de: {
    title: `Glossare: Helvetra verwendet jetzt Ihre Begriffe`,
    subtitle:
      `Erfassen Sie die Wörter, auf die es Ihnen ankommt, einmal in Ihren Sprachen, und jede Übersetzung verwendet sie. Gemacht für ein Land, in dem dasselbe Amt in fast jedem Kanton anders heisst.`,
    s1: {
      heading: `Der Syndic von Lausanne ist kein Firmenjurist`,
      p1: `Nehmen wir einen einfachen französischen Satz: <em>«Le Conseil d'État a reçu le syndic de Lausanne pour parler des primes de caisse maladie.»</em> Ohne Hilfe übersetzte Helvetra ihn so: <em>«Der Staatsrat hat den Syndikus von Lausanne empfangen.»</em> Ein <em>Syndikus</em> ist im Deutschen aber der ständige Rechtsbeistand eines grossen Unternehmens oder Verbandes, nicht das Oberhaupt einer Gemeinde. Und <em>Staatsrat</em> heisst die Regierung im Wallis, während man in Zürich oder Bern <em>Regierungsrat</em> erwartet.`,
      p2: `Das ist nicht wirklich ein Fehler des Modells. In der Schweiz trägt dasselbe Amt je nach Kanton und Sprache verschiedene Namen. Das Historische Lexikon der Schweiz nennt für die Kantonsregierungen Regierungsrat, Staatsrat, Conseil d'État und Consiglio di Stato. Das Oberhaupt einer Gemeinde ist auf Deutsch meist Gemeindepräsident oder Gemeindeammann, in der Waadt und in Freiburg Syndic, in Genf und im Jura Maire und im Tessin Sindaco. Welches Wort richtig ist, hängt davon ab, für wen Sie schreiben, und das wissen nur Sie.`,
    },
    s2: {
      heading: `Ihr Glossar`,
      p1: `Ab heute können Sie solche Begriffe in einem Glossar speichern. Erfassen Sie einen Begriff einmal in den Sprachen, die Sie brauchen, zum Beispiel <strong>Regierungsrat</strong>, <strong>Conseil d'État</strong> und <strong>Consiglio di Stato</strong>. Helvetra verwendet ihn dann überall, wo er in Ihrem Text vorkommt, in alle Richtungen zwischen diesen Sprachen. Mit Glossar wird derselbe Satz zu: <em>«Der Regierungsrat hat den Gemeindepräsidenten von Lausanne empfangen, um über die Krankenkassenprämien zu sprechen.»</em>`,
      caption1: `Der Übersetzer zeigt, welche Glossarbegriffe er im Text angewendet hat.`,
      p2: `Namen und Marken können Sie in allen Sprachen unverändert lassen. Begriffe werden auch in anderen grammatischen Formen und sogar mit einem kleinen Tippfehler erkannt, und mit einem Schalter lässt sich das Glossar für einen einzelnen Text ausschalten. Sie verwalten alles in einem Bereich neben dem Übersetzer und können die ganze Liste als CSV-Datei importieren oder exportieren.`,
      caption2: `Der Glossarbereich: oben die in diesem Text verwendeten Begriffe, darunter das ganze Glossar.`,
    },
    s3: {
      heading: `Was wir speichern und was nicht`,
      p1: `Helvetra hat Ihre Texte und Übersetzungen nie gespeichert, und daran ändert sich nichts. Das Glossar ist das Erste, was Sie schreiben und was wir behalten: Es wird mit Ihrem Konto gespeichert, bis Sie es löschen, damit Sie es nicht jedes Mal neu erfassen müssen.`,
      p2: `Beim Übersetzen werden nur die Einträge, deren Begriffe in Ihrem Text vorkommen, zusammen mit dem Text an das Modell geschickt, nie das ganze Glossar. Wie jede Übersetzung geschieht das in der Schweiz.`,
    },
    s4: {
      heading: `Pläne, API und Schweizerdeutsch`,
      p1: `Basic umfasst 5 Einträge, genug, um es mit Ihren wichtigsten Begriffen auszuprobieren. Helvetra+ umfasst 10'000. Dasselbe Glossar funktioniert auch in der API, ebenfalls mit 10'000 Einträgen: Entwicklerinnen und Entwickler verwalten es über die Glossar-Endpunkte, und jede Übersetzung meldet, welche Begriffe sie angewendet hat.`,
      p2: `Schweizerdeutsch ist als Beta dabei. Die Begriffe werden verwendet, aber der Satz drumherum rutscht manchmal ins Hochdeutsche. Daran arbeiten wir.`,
    },
    s5: {
      heading: `Wie es weitergeht`,
      p1: `Als Nächstes kommt das Glossar in die iOS-App. Danach möchten wir das Erfassen beschleunigen, indem Sie ein Wort direkt in einer Übersetzung markieren.`,
      p2: `Welche Begriffe soll Helvetra für Sie richtig übersetzen? Schreiben Sie uns an ${MAIL}. Jedes Beispiel hilft uns, das Glossar zu verbessern.`,
    },
    resources: {
      heading: `Ressourcen`,
      items: [
        `Fragen und Antworten: <a href="/de/faq">Helvetra FAQ</a>`,
        `Für Entwicklerinnen und Entwickler: <a href="/de/developers/docs">API-Dokumentation</a>, Abschnitt Glossar`,
        `Namen der Kantonsregierungen: <a href="https://hls-dhs-dss.ch/de/articles/010243/" target="_blank" rel="noopener">Kantonsregierungen</a> (Historisches Lexikon der Schweiz)`,
        `Namen des Gemeindeoberhaupts: <a href="https://hls-dhs-dss.ch/de/articles/027477/" target="_blank" rel="noopener">Gemeindepräsident</a> (Historisches Lexikon der Schweiz)`,
        `Was ein Syndikus ist: <a href="https://www.duden.de/rechtschreibung/Syndikus" target="_blank" rel="noopener">Duden</a>`,
      ],
    },
    cta: {
      text: `Legen Sie Ihr Glossar an und übersetzen Sie mit Ihren eigenen Begriffen.`,
      button: `Helvetra öffnen`,
    },
    meta: {
      description:
        `Helvetra hat jetzt Glossare: Begriffe einmal in mehreren Sprachen erfassen, und jede Übersetzung verwendet sie. Gemacht für Schweizer Begriffe, die von Kanton zu Kanton wechseln. 5 Einträge mit Basic, 10'000 mit Helvetra+ und in der API.`,
      ogDescription:
        `Begriffe einmal erfassen, und jede Übersetzung verwendet sie. Glossare in Helvetra, gemacht für Schweizer Begriffe.`,
    },
  },
  fr: {
    title: `Glossaires : Helvetra utilise désormais vos termes`,
    subtitle:
      `Enregistrez une fois les mots qui comptent pour vous, dans vos langues de travail, et chaque traduction les utilise. Conçu pour un pays où la même fonction porte un nom différent dans presque chaque canton.`,
    s1: {
      heading: `Le syndic de Lausanne n'est pas un juriste d'entreprise`,
      p1: `Prenons une phrase simple : <em>« Le Conseil d'État a reçu le syndic de Lausanne pour parler des primes de caisse maladie. »</em> Sans aide, Helvetra l'a traduite en allemand ainsi : <em>« Der Staatsrat hat den Syndikus von Lausanne empfangen. »</em> Or en allemand, un <em>Syndikus</em> est le conseiller juridique permanent d'une grande entreprise ou d'une association, pas le chef d'une commune. Et <em>Staatsrat</em> est le nom utilisé en Valais, alors qu'un lecteur de Zurich ou de Berne attend <em>Regierungsrat</em>.`,
      p2: `Ce n'est pas vraiment la faute du modèle. En Suisse, la même fonction porte des noms différents selon le canton et la langue. Le Dictionnaire historique de la Suisse cite Regierungsrat, Staatsrat, Conseil d'État et Consiglio di Stato pour les gouvernements cantonaux. Le chef d'une commune est le plus souvent un Gemeindepräsident ou un Gemeindeammann en allemand, un syndic dans les cantons de Vaud et de Fribourg, un maire à Genève et dans le Jura, et un sindaco au Tessin. Le bon mot dépend de la personne à qui vous écrivez, et vous seul·e le savez.`,
    },
    s2: {
      heading: `Votre glossaire`,
      p1: `Dès aujourd'hui, vous pouvez enregistrer ces termes dans un glossaire. Saisissez un terme une fois dans les langues dont vous avez besoin, par exemple <strong>Conseil d'État</strong>, <strong>Regierungsrat</strong> et <strong>Consiglio di Stato</strong>, et Helvetra l'utilise partout où il apparaît dans votre texte, dans tous les sens entre ces langues. Avec un glossaire, la même phrase devient : <em>« Der Regierungsrat hat den Gemeindepräsidenten von Lausanne empfangen, um über die Krankenkassenprämien zu sprechen. »</em>`,
      caption1: `Le traducteur indique les termes du glossaire qu'il a appliqués au texte.`,
      p2: `Les noms et les marques peuvent rester tels quels dans toutes les langues. Les termes sont reconnus sous d'autres formes grammaticales et même avec une petite faute de frappe, et un interrupteur désactive le glossaire pour un seul texte. Vous gérez tout dans un panneau à côté du traducteur, et vous pouvez importer ou exporter toute la liste en fichier CSV.`,
      caption2: `Le panneau du glossaire : en haut les termes utilisés dans ce texte, en dessous le glossaire complet.`,
    },
    s3: {
      heading: `Ce que nous enregistrons, et ce que nous n'enregistrons pas`,
      p1: `Helvetra n'a jamais enregistré vos textes ni vos traductions, et cela ne change pas. Le glossaire est la première chose que vous écrivez et que nous conservons : il est enregistré avec votre compte jusqu'à ce que vous le supprimiez, pour que vous n'ayez pas à le saisir à chaque fois.`,
      p2: `Lors d'une traduction, seules les entrées dont les termes apparaissent dans votre texte sont envoyées au modèle avec celui-ci, jamais le glossaire entier. Comme toute traduction, cela se passe en Suisse.`,
    },
    s4: {
      heading: `Forfaits, API et suisse allemand`,
      p1: `Basic comprend 5 entrées, de quoi l'essayer avec vos termes les plus importants. Helvetra+ en comprend 10'000. Le même glossaire fonctionne dans l'API, également avec 10'000 entrées : les développeuses et développeurs le gèrent via les endpoints du glossaire, et chaque traduction indique les termes qu'elle a appliqués.`,
      p2: `Le suisse allemand est inclus en version bêta. Les termes sont utilisés, mais la phrase autour glisse parfois vers l'allemand standard. Nous y travaillons.`,
    },
    s5: {
      heading: `La suite`,
      p1: `Le glossaire arrive ensuite dans l'app iOS. Après cela, nous voulons rendre l'ajout d'un terme plus rapide, en sélectionnant un mot directement dans une traduction.`,
      p2: `Quels termes Helvetra doit-il traduire correctement pour vous ? Écrivez-nous à ${MAIL}. Chaque exemple nous aide à améliorer le glossaire.`,
    },
    resources: {
      heading: `Ressources`,
      items: [
        `Questions et réponses : <a href="/fr/faq">FAQ Helvetra</a>`,
        `Pour les développeurs : <a href="/fr/developers/docs">documentation de l'API</a>, section Glossaire`,
        `Noms des gouvernements cantonaux : <a href="https://hls-dhs-dss.ch/fr/articles/010243/" target="_blank" rel="noopener">Gouvernements cantonaux</a> (Dictionnaire historique de la Suisse)`,
        `Noms du chef de la commune : <a href="https://hls-dhs-dss.ch/fr/articles/027477/" target="_blank" rel="noopener">Président de commune</a> (Dictionnaire historique de la Suisse)`,
        `Ce qu'est un Syndikus : <a href="https://www.duden.de/rechtschreibung/Syndikus" target="_blank" rel="noopener">Duden</a> (en allemand)`,
      ],
    },
    cta: {
      text: `Créez votre glossaire et traduisez avec vos propres termes.`,
      button: `Ouvrir Helvetra`,
    },
    meta: {
      description:
        `Helvetra a désormais des glossaires : saisissez vos termes une fois dans plusieurs langues, et chaque traduction les utilise. Conçu pour une terminologie suisse qui change d'un canton à l'autre. 5 entrées avec Basic, 10'000 avec Helvetra+ et dans l'API.`,
      ogDescription:
        `Saisissez vos termes une fois, et chaque traduction les utilise. Les glossaires dans Helvetra, conçus pour la terminologie suisse.`,
    },
  },
  it: {
    title: `Glossari: Helvetra ora usa i tuoi termini`,
    subtitle:
      `Salva una volta le parole che contano per te, nelle lingue in cui lavori, e ogni traduzione le usa. Pensato per un paese in cui la stessa carica ha un nome diverso in quasi ogni cantone.`,
    s1: {
      heading: `Il syndic di Losanna non è un giurista d'azienda`,
      p1: `Prendiamo una semplice frase francese: <em>«Le Conseil d'État a reçu le syndic de Lausanne pour parler des primes de caisse maladie.»</em> Senza aiuto, Helvetra l'ha tradotta in tedesco così: <em>«Der Staatsrat hat den Syndikus von Lausanne empfangen.»</em> In tedesco però un <em>Syndikus</em> è il consulente legale permanente di una grande azienda o di un'associazione, non il capo di un comune. E <em>Staatsrat</em> è il nome usato in Vallese, mentre chi legge a Zurigo o a Berna si aspetta <em>Regierungsrat</em>.`,
      p2: `Non è davvero colpa del modello. In Svizzera la stessa carica ha nomi diversi a seconda del cantone e della lingua. Il Dizionario storico della Svizzera elenca Regierungsrat, Staatsrat, Conseil d'État e Consiglio di Stato per i governi cantonali. Il capo di un comune è perlopiù un Gemeindepräsident o un Gemeindeammann in tedesco, un syndic nei cantoni di Vaud e Friburgo, un maire a Ginevra e nel Giura, e un sindaco in Ticino. Quale parola sia giusta dipende da chi ti legge, e lo sai solo tu.`,
    },
    s2: {
      heading: `Il tuo glossario`,
      p1: `Da oggi puoi salvare questi termini in un glossario. Inserisci un termine una volta nelle lingue che ti servono, per esempio <strong>Consiglio di Stato</strong>, <strong>Regierungsrat</strong> e <strong>Conseil d'État</strong>, e Helvetra lo usa ovunque compaia nel tuo testo, in tutte le direzioni tra queste lingue. Con un glossario, la stessa frase diventa: <em>«Der Regierungsrat hat den Gemeindepräsidenten von Lausanne empfangen, um über die Krankenkassenprämien zu sprechen.»</em>`,
      caption1: `Il traduttore mostra quali termini del glossario ha applicato al testo.`,
      p2: `Nomi e marchi possono restare invariati in tutte le lingue. I termini vengono riconosciuti anche in altre forme grammaticali e persino con un piccolo errore di battitura, e un interruttore disattiva il glossario per un singolo testo. Gestisci tutto in un pannello accanto al traduttore, e puoi importare o esportare l'intero elenco come file CSV.`,
      caption2: `Il pannello del glossario: in alto i termini usati in questo testo, sotto l'intero glossario.`,
    },
    s3: {
      heading: `Cosa salviamo, e cosa no`,
      p1: `Helvetra non ha mai salvato i tuoi testi né le tue traduzioni, e questo non cambia. Il glossario è la prima cosa che scrivi e che conserviamo: viene salvato con il tuo account finché non lo elimini, così non devi inserirlo ogni volta.`,
      p2: `Quando traduci, solo le voci i cui termini compaiono nel tuo testo vengono inviate al modello insieme al testo, mai l'intero glossario. Come ogni traduzione, questo avviene in Svizzera.`,
    },
    s4: {
      heading: `Piani, API e svizzero tedesco`,
      p1: `Basic comprende 5 voci, abbastanza per provarlo con i tuoi termini più importanti. Helvetra+ ne comprende 10'000. Lo stesso glossario funziona anche nell'API, sempre con 10'000 voci: chi sviluppa lo gestisce tramite gli endpoint del glossario, e ogni traduzione indica quali termini ha applicato.`,
      p2: `Lo svizzero tedesco è incluso in versione beta. I termini vengono usati, ma la frase intorno a volte scivola verso il tedesco standard. Ci stiamo lavorando.`,
    },
    s5: {
      heading: `Cosa viene dopo`,
      p1: `Il glossario arriverà presto nell'app iOS. Poi vogliamo rendere più rapido aggiungere un termine, selezionando una parola direttamente in una traduzione.`,
      p2: `Quali termini vuoi che Helvetra traduca correttamente per te? Scrivici a ${MAIL}. Ogni esempio ci aiuta a migliorare il glossario.`,
    },
    resources: {
      heading: `Risorse`,
      items: [
        `Domande e risposte: <a href="/it/faq">FAQ di Helvetra</a>`,
        `Per chi sviluppa: <a href="/it/developers/docs">documentazione dell'API</a>, sezione Glossario`,
        `Nomi dei governi cantonali: <a href="https://hls-dhs-dss.ch/it/articles/010243/" target="_blank" rel="noopener">Governi cantonali</a> (Dizionario storico della Svizzera)`,
        `Nomi del capo del comune: <a href="https://hls-dhs-dss.ch/it/articles/027477/" target="_blank" rel="noopener">Sindaco</a> (Dizionario storico della Svizzera)`,
        `Cos'è un Syndikus: <a href="https://www.duden.de/rechtschreibung/Syndikus" target="_blank" rel="noopener">Duden</a> (in tedesco)`,
      ],
    },
    cta: {
      text: `Crea il tuo glossario e traduci con i tuoi termini.`,
      button: `Apri Helvetra`,
    },
    meta: {
      description:
        `Helvetra ora ha i glossari: inserisci i tuoi termini una volta in più lingue, e ogni traduzione li usa. Pensato per la terminologia svizzera che cambia da cantone a cantone. 5 voci con Basic, 10'000 con Helvetra+ e nell'API.`,
      ogDescription:
        `Inserisci i tuoi termini una volta, e ogni traduzione li usa. I glossari in Helvetra, pensati per la terminologia svizzera.`,
    },
  },
} as const

const t = computed(() => content[locale.value as keyof typeof content] || content.en)

const canonical = computed(() => {
  const path = '/news/glossaries'
  return locale.value === 'en'
    ? `https://helvetra.ch${path}`
    : `https://helvetra.ch/${locale.value}${path}`
})

const ogImageUrl = 'https://helvetra.ch/img/news/glossaries/og.jpg'

useJsonLd(getArticleSchema({
  headline: t.value.title,
  description: t.value.subtitle,
  datePublished: '2026-12-27',
  dateModified: '2026-12-27',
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
    { property: 'article:published_time', content: '2026-12-27' },
    { property: 'article:section', content: 'News' },
    { property: 'article:tag', content: 'Glossary' },
    { property: 'article:tag', content: 'Switzerland' },
    { property: 'article:tag', content: 'Release' },
    { property: 'og:description', content: t.value.meta.ogDescription },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: t.value.title },
    { name: 'twitter:image', content: ogImageUrl },
  ],
}))
</script>
