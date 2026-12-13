const FAQ_ITEMS = [
  {
    q: "Est-ce qu'on peut être accompagné pour des études supérieures en Espagne ?",
    a: "Oui, Bourbon Academy accompagne les étudiants pour des études supérieures en Espagne. L’équipe aide à choisir la filière, puis à préparer la candidature. Elle guide aussi les bulletins scolaires pour construire un dossier cohérent avec le parcours demandé.",
  },
  {
    q: "Vous faites aussi l'orientation pour les études dentaires en Espagne ?",
    a: "Oui, Bourbon Academy traite aussi les études dentaires en Espagne. Le site mentionne ce parcours parmi les formations suivies, avec un appui sur la candidature et l’étude du dossier. L’équipe reste sur les informations utiles au projet et ne choisit pas l’orientation à votre place.",
  },
  {
    q: "Comment je peux commencer avec Bourbon Academy ?",
    a: "Vous commencez en ligne avec Bourbon Academy. Le site présente un accompagnement sur la candidature et sur le choix de la filière. Préparez d’abord vos bulletins scolaires et les éléments de votre parcours, puis rassemblez les informations liées à votre projet d’études en Espagne.",
  },
  {
    q: "Est-ce que vous aidez pour les bulletins scolaires ?",
    a: "Oui, Bourbon Academy guide aussi les bulletins scolaires. L’équipe aide à structurer les informations du dossier pour qu’elles suivent le même parcours que votre choix de filière. Vous gardez la main sur votre projet d’études et sur les décisions finales.",
  },
  {
    q: "Vous accompagnez pour la médecine en Espagne admission ?",
    a: "Oui, Bourbon Academy accompagne aussi la médecine en Espagne admission. Le site met l’accent sur la préparation de la candidature et sur l’étude du dossier. L’accompagnement part de votre parcours scolaire et des matières que vous avez suivies.",
  },
  {
    q: "Est-ce que vous aidez pour étudier en Espagne bourse ?",
    a: "Oui, Bourbon Academy parle aussi de étudier en Espagne bourse dans son blog. Le site traite du financement des études en Espagne et du choix de la filière. L’accompagnement reste centré sur la candidature et sur les éléments à préparer pour le dossier.",
  },
  {
    q: "Qu'est-ce qui distingue Bourbon Academy pour une inscription université Espagne ?",
    a: "Bourbon Academy se distingue par un accompagnement centré sur l’inscription université Espagne et sur la cohérence du dossier. L’équipe aide du choix de la filière jusqu’à la candidature. Le site parle aussi de l’études vétérinaire espagne et de l’université privée dentaire espagne, avec un suivi en ligne.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

/* got_the_ref:faq */
export function HomeFaq() {
  return (
    <>
      <section
        className="gtr-faq mx-auto my-14 max-w-[1080px] px-5"
        aria-labelledby="gtr-faq-title"
      >
        <div className="mb-5">
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-[.14em] text-[#161616]">
            Questions fréquentes
          </p>
          <h2
            id="gtr-faq-title"
            className="m-0 text-[30px] font-bold leading-[1.15] tracking-[-.01em]"
          >
            Ce que vous nous demandez le plus
          </h2>
        </div>
        {FAQ_ITEMS.map((item, i) => (
          <details
            key={item.q}
            className={`group border-t border-[rgba(22,22,22,0.22)] ${
              i === FAQ_ITEMS.length - 1
                ? "border-b border-b-[rgba(22,22,22,0.22)]"
                : ""
            }`}
          >
            <summary className="flex cursor-pointer list-none items-center gap-4 py-[18px] text-[17px] font-semibold leading-[1.35] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#161616] [&::-webkit-details-marker]:hidden">
              <span className="flex-1">{item.q}</span>
              <span
                aria-hidden="true"
                className="inline-flex size-[26px] flex-none items-center justify-center rounded-full bg-[rgba(22,22,22,0.07)] text-lg leading-none text-[#161616] transition-transform duration-200 group-open:rotate-45 group-open:bg-[#161616] group-open:text-white"
              >
                +
              </span>
            </summary>
            <div className="pb-5 pr-[42px] text-base leading-[1.65] opacity-80">
              <p className="m-0">{item.a}</p>
            </div>
          </details>
        ))}
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </>
  );
}
/* /got_the_ref:faq */
