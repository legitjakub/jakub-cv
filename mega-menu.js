/* Mega menu for the desktop header (main site and blog).
   The header keeps plain links, so everything works without this script.
   On wide screens Realizace / Služby / Průvodce get a panel: project cards
   with a short muted loop from each live store, and for services and articles
   a preview that follows the item under the pointer or keyboard focus.
   Media load the first time a panel opens; the loops play only while their
   panel is open and stay still posters for reduced motion or Save-Data. */
(() => {
  const en = document.documentElement.lang === 'en';
  const S = '/assets/work/menu/';
  const ARTICLES = {"cs":{"/shopify-pruvodce/cena-shopify-eshopu/":["Kolik stojí Shopify e-shop v roce 2026?","Náklady","Co tvoří cenu platformy, šablony, aplikací, vývoje, testování a následné technické podpory.","5 min čtení","/assets/covers/cs-cena-shopify-eshopu-720.webp"],"/shopify-pruvodce/shopify-vs-shoptet-vs-woocommerce/":["Jak vybrat e-shopovou platformu: Shopify, Shoptet, nebo WooCommerce?","Platforma","Věcné srovnání pro český a slovenský e-shop podle provozu, rozvoje a mezinárodních ambicí.","5 min čtení","/assets/covers/cs-shopify-vs-shoptet-vs-woocommerce-720.webp"],"/shopify-pruvodce/shopify-aplikace-a-integrace/":["Shopify aplikace a integrace","Vývoj","Kdy stačí hotová aplikace, kdy upravit šablonu a kdy má smysl samostatné řešení nebo napojení.","5 min čtení","/assets/covers/cs-shopify-aplikace-a-integrace-720.webp"],"/shopify-pruvodce/shopify-sablona-a-redesign/":["Kdy Shopify šablona nestačí","Návrh & vývoj","Rozdíl mezi úpravou šablony, vlastními sekcemi a redesignem, který zůstane rychlý a udržitelný.","5 min čtení","/assets/covers/cs-shopify-sablona-a-redesign-720.webp"],"/shopify-pruvodce/shopify-plus-b2b-d2c/":["Shopify B2B v roce 2026: kdy stačí běžný tarif a kdy Plus","Růst","Firmy, katalogy, individuální ceny a rozhodnutí, zda pokročilejší plán odpovídá skutečným potřebám.","4 min čtení","/assets/covers/cs-shopify-plus-b2b-d2c-720.webp"],"/shopify-pruvodce/migrace-na-shopify/":["Migrace na Shopify bez zbytečných ztrát","Migrace","Data, SEO, integrace, doména a kontrolované spuštění při přechodu z WooCommerce, Shoptetu nebo jiného řešení.","5 min čtení","/assets/covers/cs-migrace-na-shopify-720.webp"],"/shopify-pruvodce/shopify-seo/":["Shopify SEO: co platforma řeší sama a co musíte nastavit","SEO","Technické základy, struktura obchodu, produkty, kolekce, metadata, robots.txt a měření v Search Console.","7 min čtení","/assets/covers/cs-shopify-seo-720.webp"],"/shopify-pruvodce/shopify-markets-expanze/":["Shopify Markets pro české a slovenské e-shopy","Expanze","Trhy, jazyky, domény, měny, lokální ceny, obsah a mezinárodní SEO před vstupem do nové země.","7 min čtení","/assets/covers/cs-shopify-markets-expanze-720.webp"],"/shopify-pruvodce/rychlost-shopify-eshopu/":["Jak zrychlit Shopify e-shop bez honby za skóre","Výkon","Core Web Vitals, reálná data, Lighthouse a dopad šablony, aplikací, JavaScriptu, médií a analytiky.","7 min čtení","/assets/covers/cs-rychlost-shopify-eshopu-720.webp"],"/shopify-pruvodce/shopify-payments-cesko-slovensko/":["Shopify platby v Česku a na Slovensku","Platby","Aktuální dostupnost, karty, zrychlené platby, externí poskytovatelé, poplatky a testování pokladny.","7 min čtení","/assets/covers/cs-shopify-payments-cesko-slovensko-720.webp"],"/shopify-pruvodce/sprava-a-podpora-shopify/":["Kdo vám opraví Shopify e-shop?","Správa","Rozdělení odpovědnosti mezi Shopify Support, autora šablony, aplikaci, samostatného vývojáře a agenturu.","6 min čtení","/assets/covers/cs-sprava-a-podpora-shopify-720.webp"],"/shopify-pruvodce/shopify-plus-cesky-trh/":["Shopify Plus pro český e-shop v roce 2026","Velké e-shopy","Výhody, reálná cena, specifika českého trhu a zkušenosti z projektů Posedla a Facederma. Včetně novinek ze Spring ’26 Edition.","10 min čtení","/assets/covers/cs-shopify-plus-cesky-trh-720.webp"],"/shopify-pruvodce/shopify-editions-spring-26/":["Shopify Editions Spring ’26: co je nového pro e-shopy","Novinky","Agentic commerce, Sidekick, B2B nově i mimo Shopify Plus, POS v11 a další novinky z vydání 17. června 2026.","6 min čtení","/assets/covers/cs-shopify-editions-spring-26-720.webp"],"/shopify-pruvodce/shopify-agentic-commerce/":["Agentic commerce: jak nakupují AI agenti a co to znamená pro e-shop","AI","Jak funguje Universal Commerce Protocol a Shopify Catalog a co musí e-shop udělat, aby ho AI agenti našli.","6 min čtení","/assets/covers/cs-shopify-agentic-commerce-720.webp"],"/shopify-pruvodce/optimalizace-shopify-pro-ai-agenty/":["Optimalizace Shopify pro AI agenty: co opravdu udělat","AI","Co nastavit v Shopify Catalogu, kategoriích, metafieldech, variantách a zásadách, aby agenti nabídku správně pochopili.","8 min čtení","/assets/covers/cs-optimalizace-shopify-pro-ai-agenty-720.webp"],"/shopify-pruvodce/ai-vyvoj-shopify/":["AI ve vývoji Shopify e-shopů: co změnil AI Toolkit","Vývoj","Co přinesl Shopify AI Toolkit, kde AI vývoj zrychluje a kde je pořád potřeba člověk. K dispozici i v angličtině.","6 min čtení","/assets/covers/cs-ai-vyvoj-shopify-720.webp"],"/shopify-pruvodce/shopify-functions-migrace/":["Shopify Scripts skončily: přechod na Functions","Pokladna","Scripts se 30. června 2026 přestaly vykonávat. Co to rozbilo, čím to nahradit a kdy je potřeba Plus. K dispozici i v angličtině.","6 min čtení","/assets/covers/cs-shopify-functions-migrace-720.webp"],"/shopify-pruvodce/shopify-vs-shoptet/":["Shopify vs. Shoptet 2026: srovnání pro český e-shop","Srovnání 2026","Tarify, lokální provoz, vývoj na míru, správa a expanze ve srovnání dvou hostovaných platforem.","7 min čtení","/assets/covers/cs-shopify-vs-shoptet-720.webp"],"/shopify-pruvodce/shopify-vs-woocommerce/":["Shopify vs. WooCommerce 2026: co vybrat pro e-shop","Srovnání 2026","Hostovaná platforma versus otevřený WordPress ekosystém z pohledu nákladů, údržby, výkonu a vývoje.","7 min čtení","/assets/covers/cs-shopify-vs-woocommerce-720.webp"],"/shopify-pruvodce/shopify-vs-upgates/":["Shopify vs. Upgates 2026: srovnání e-shopových řešení","Srovnání 2026","Lokálně zaměřené řešení a globální platforma podle tarifů, jazyků, designu, integrací a růstu.","6 min čtení","/assets/covers/cs-shopify-vs-upgates-720.webp"],"/shopify-pruvodce/co-je-shopify/":["Co je Shopify, jak funguje a komu se v Česku hodí","Platforma","Srozumitelný úvod: cena, čeština, výhody, nevýhody a zkušenosti z projektů.","6 min čtení","/assets/covers/cs-co-je-shopify-720.webp"],"/shopify-pruvodce/shopify-zasilkovna-doprava-fakturace/":["Shopify v Česku: Zásilkovna, dobírka, faktury a Heureka","Provoz","Aplikace pro české dopravce, účetnictví a srovnávače s cenami a omezeními.","6 min čtení","/assets/covers/cs-shopify-zasilkovna-doprava-fakturace-720.webp"],"/shopify-pruvodce/eet-2-0-shopify/":["EET 2.0 a Shopify: co musí udělat e-shop a co prodejna","EET 2.0","Které platby se od 1. ledna 2027 evidují a jak to vyřešit se Shopify POS.","5 min čtení","/assets/covers/cs-eet-2-0-shopify-720.webp"]},"en":{"/shopify-guide/shopify-store-cost/":["How Much Does a Shopify Store Cost in 2026?","Costs","What determines the cost of the platform, theme, apps, development, testing and ongoing support.","5 min reading","/assets/covers/en-shopify-store-cost-720.webp"],"/shopify-guide/shopify-vs-shoptet-vs-woocommerce/":["How to Choose an Ecommerce Platform: Shopify, Shoptet or WooCommerce","Platform","A practical comparison for Czech and Slovak stores based on operations, customisation and international plans.","5 min reading","/assets/covers/en-shopify-vs-shoptet-vs-woocommerce-720.webp"],"/shopify-guide/shopify-apps-integrations/":["Shopify Apps and Integrations: Choosing the Right Approach","Development","When a ready-made app is enough, when to modify a theme and when a custom integration makes sense.","5 min reading","/assets/covers/en-shopify-apps-integrations-720.webp"],"/shopify-guide/shopify-theme-redesign/":["Shopify Theme vs Custom Redesign: When to Upgrade","Design & development","The difference between theme changes, custom sections and a redesign that remains fast and maintainable.","5 min reading","/assets/covers/en-shopify-theme-redesign-720.webp"],"/shopify-guide/shopify-plus-b2b-d2c/":["Shopify B2B in 2026: Standard Plans vs Shopify Plus","Growth","Companies, catalogues, individual pricing and deciding whether a more advanced plan fits your real needs.","4 min reading","/assets/covers/en-shopify-plus-b2b-d2c-720.webp"],"/shopify-guide/migrate-to-shopify/":["Migrating to Shopify: Data, SEO and a Safer Launch","Migration","Data, SEO, integration, domain and controlled launch when switching from WooCommerce, Shoptet or another solution.","5 min reading","/assets/covers/en-migrate-to-shopify-720.webp"],"/shopify-guide/shopify-seo/":["Shopify SEO: What Shopify Handles and What You Control","SEO","Technical basics, store structure, products, collections, metadata, robots.txt and measurement in Search Console.","7 min reading","/assets/covers/en-shopify-seo-720.webp"],"/shopify-guide/shopify-markets-expansion/":["Shopify Markets: International Expansion for Online Stores","Expansion","Markets, languages, domains, currencies, local prices, content and international SEO before entering a new country.","7 min reading","/assets/covers/en-shopify-markets-expansion-720.webp"],"/shopify-guide/shopify-store-speed/":["How to Improve Shopify Store Speed and Core Web Vitals","Performance","Core Web Vitals, Real Data, Lighthouse and Impact of Themes, Apps, JavaScript, Media and Analytics.","7 min reading","/assets/covers/en-shopify-store-speed-720.webp"],"/shopify-guide/shopify-payments-czechia-slovakia/":["Shopify Payments in Czechia and Payment Options in Slovakia (2026)","Payments","Current availability, cards, accelerated payments, third-party providers, fees and checkout testing.","7 min reading","/assets/covers/en-shopify-payments-czechia-slovakia-720.webp"],"/shopify-guide/shopify-support-developer-agency/":["Shopify Support vs Developer vs Agency","Maintenance","How responsibility is divided between Shopify Support, a theme or app vendor, an independent developer and an agency.","6 min reading","/assets/covers/en-shopify-support-developer-agency-720.webp"],"/shopify-guide/shopify-plus-czech-market/":["Shopify Plus for Czech Stores in 2026: Features and Cost","Enterprise","Current pricing, B2B features, expansion stores, Czech market requirements and experience from the Posedla project.","8 min reading","/assets/covers/en-shopify-plus-czech-market-720.webp"],"/shopify-guide/shopify-editions-spring-26/":["Shopify Editions Spring ’26: Key Updates for Merchants","News","Agentic commerce, Sidekick, wider B2B access, POS v11 and other updates from the 17 June 2026 release.","6 min reading","/assets/covers/en-shopify-editions-spring-26-720.webp"],"/shopify-guide/shopify-agentic-commerce/":["Agentic Commerce: AI Shopping on Shopify in 2026","AI","How Universal Commerce Protocol and Shopify Catalog work, and what a store needs for discovery by AI agents.","6 min reading","/assets/covers/en-shopify-agentic-commerce-720.webp"],"/shopify-guide/shopify-ai-agent-optimization/":["Optimising Shopify for AI agents: what actually helps","AI","What to set up in Shopify Catalog, categories, metafields, variants and policies so agents understand your offer.","8 min reading","/assets/covers/en-shopify-ai-agent-optimization-720.webp"],"/shopify-guide/ai-shopify-development/":["AI in Shopify Development: What the AI Toolkit Changes","Development","What Shopify AI Toolkit can speed up and where experienced review, testing and architectural decisions still matter.","6 min reading","/assets/covers/en-ai-shopify-development-720.webp"],"/shopify-guide/shopify-functions-migration/":["Shopify Scripts Have Ended: Moving to Shopify Functions","Checkout","What stopped working after 30 June 2026, how to audit the old logic and when Shopify Functions require Plus.","6 min reading","/assets/covers/en-shopify-functions-migration-720.webp"],"/shopify-guide/shopify-vs-shoptet/":["Shopify vs Shoptet 2026 for Czech and Slovak Stores","2026 comparison","Plans, local operations, custom development, management and expansion across two hosted platforms.","7 min reading","/assets/covers/en-shopify-vs-shoptet-720.webp"],"/shopify-guide/shopify-vs-woocommerce/":["Shopify vs WooCommerce 2026: Which Should You Choose?","2026 comparison","A hosted platform and an open WordPress ecosystem compared by costs, maintenance, performance and development.","7 min reading","/assets/covers/en-shopify-vs-woocommerce-720.webp"],"/shopify-guide/shopify-vs-upgates/":["Shopify vs Upgates 2026: A Practical Comparison","2026 comparison","A locally focused solution and a global platform compared by plans, languages, design, integrations and growth.","6 min reading","/assets/covers/en-shopify-vs-upgates-720.webp"],"/shopify-guide/shopify-czech-shipping-invoicing/":["Running Shopify in Czechia: Packeta, cash on delivery, invoices and Heureka","Operations","Apps for Czech carriers, accounting and price comparison sites, with prices and limits.","7 min reading","/assets/covers/en-shopify-czech-shipping-invoicing-720.webp"],"/shopify-guide/eet-2-0-shopify-pos/":["EET 2.0 and Shopify POS: what Czech stores must do from January 2027","EET 2.0","Which payments are recorded from 1 January 2027 and how to handle them with Shopify POS.","6 min reading","/assets/covers/en-eet-2-0-shopify-pos-720.webp"]}};
  const A = ARTICLES[en ? 'en' : 'cs'];
  // Service items open an email with a short brief to fill in, not the home page.
  const mail = (subject, lines) => 'mailto:jakub.hrncir24@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
  const DATA = en ? {
    work: { title: 'Case studies', all: ['/en/#case-studies', 'All case studies'], cards: [
      ['/en/work/posedla/', 'Posedla', 'Shopify Plus across four markets', 'po'],
      ['/en/work/facederma/', 'Facederma', 'WooCommerce to Shopify Plus, B2B for salons', 'fd'],
      ['/en/work/bohemian/', 'Bohemian Coffee House', 'Theme and coffee data model', 'bc'],
      ['/en/work/molecules/', 'Molecules of Life', 'A new store for the German market', 'mo'],
      ['/en/work/peaceofalm/', 'Peace of Alm', 'Theme for certified baby skincare', 'pa'],
      ['/en/work/surprisedrinks/', 'Surprise Drinks', 'Brand site with mini-games', 'sd'],
    ] },
    services: { title: 'Services', all: ['/en/#shopify-development', 'All services'], note: 'Services on the left open an email with a pre-filled brief.', cols: [
      { items: [
        [mail('Enquiry: new Shopify store or redesign', ['Hello Jakub,', '', 'I am interested in a new Shopify store or a redesign.', '', 'Current site (if any):', 'What we sell and in which markets:', 'Timeline and budget:', '']), 'New store or redesign', 'From first design to launch', 'pa', 'Example: Peace of Alm', 'A theme adapted to the brand, its labels and bundles.'],
        [mail('Enquiry: theme changes and custom features', ['Hello Jakub,', '', 'I need changes to our Shopify theme or a custom feature.', '', 'Store URL:', 'What should work differently:', 'Example or inspiration:', '']), 'Theme and custom features', 'Liquid sections and changes', 'bc-data', 'Example: Bohemian Coffee House', 'Coffee data in metafields drives filters, scales and labels.'],
        [mail('Enquiry: integrations or B2B', ['Hello Jakub,', '', 'We need to connect systems or set up B2B on Shopify.', '', 'Store URL:', 'Systems to connect (ERP, stock, accounting…):', 'What the B2B part should do:', '']), 'Integrations and B2B', 'Systems, Shopify Plus, wholesale', 'fd-b2b', 'Example: Facederma', 'Salon sign-up and a separate B2B branch with its own prices.'],
      ] },
      { items: [
        ['/shopify-plus/en/', 'Shopify Plus', 'When it pays off and what it costs', 'po-plus', 'Example: Posedla', 'Plus with several markets, B2B and an ERP connection.'],
        ['/agentic-commerce/en/', 'Agentic commerce', 'Selling through AI agents', S + 'tile-agentic-en.webp', 'Guide', 'Which AI channels can sell your products and what to prepare.'],
        ['/shopify-enquiry/?source=mega-menu', 'Start a project', 'Describe what you need', S + 'tile-contact.webp', 'Jakub Hrnčíř', 'Send a short brief. I reply with questions and a realistic next step.'],
      ] },
    ] },
    guide: { title: 'Blog', all: ['/shopify-guide/', 'All articles'], featured: '/shopify-guide/shopify-ai-agent-optimization/', cols: [
      { head: 'Platform and cost', items: [
        ['/shopify-guide/shopify-vs-shoptet/', 'Shopify vs Shoptet'],
        ['/shopify-guide/shopify-vs-woocommerce/', 'Shopify vs WooCommerce'],
        ['/shopify-guide/shopify-vs-upgates/', 'Shopify vs Upgates'],
        ['/shopify-guide/shopify-store-cost/', 'What a Shopify store costs'],
      ] },
      { head: 'Build and run', items: [
        ['/shopify-guide/shopify-theme-redesign/', 'Theme vs custom redesign'],
        ['/shopify-guide/migrate-to-shopify/', 'Migrating to Shopify'],
        ['/shopify-guide/shopify-functions-migration/', 'Scripts to Functions'],
        ['/shopify-guide/shopify-apps-integrations/', 'Apps and integrations'],
        ['/shopify-guide/shopify-czech-shipping-invoicing/', 'Czech shipping and invoicing'],
      ] },
      { head: 'Growth', items: [
        ['/shopify-guide/shopify-plus-czech-market/', 'Shopify Plus for Czech stores'],
        ['/shopify-guide/shopify-plus-b2b-d2c/', 'Shopify B2B'],
        ['/shopify-guide/shopify-markets-expansion/', 'Shopify Markets'],
        ['/shopify-guide/shopify-payments-czechia-slovakia/', 'Payments in CZ and SK'],
        ['/shopify-guide/eet-2-0-shopify-pos/', 'EET 2.0 and Shopify POS'],
      ] },
      { head: 'Search, speed and AI', items: [
        ['/shopify-guide/shopify-ai-agent-optimization/', 'Optimising for AI agents'],
        ['/shopify-guide/shopify-agentic-commerce/', 'Agentic commerce'],
        ['/shopify-guide/shopify-seo/', 'Shopify SEO'],
        ['/shopify-guide/shopify-store-speed/', 'Store speed'],
      ] },
    ] },
  } : {
    work: { title: 'Realizace', all: ['/#projekty', 'Všechny realizace'], cards: [
      ['/realizace/posedla/', 'Posedla', 'Shopify Plus pro čtyři trhy', 'po'],
      ['/realizace/facederma/', 'Facederma', 'Z WooCommerce na Shopify Plus, B2B pro salony', 'fd'],
      ['/realizace/bohemian/', 'Bohemian Coffee House', 'Šablona a datový model kávy', 'bc'],
      ['/realizace/molecules/', 'Molecules of Life', 'Nový e-shop pro německý trh', 'mo'],
      ['/realizace/peaceofalm/', 'Peace of Alm', 'Šablona pro certifikovanou dětskou kosmetiku', 'pa'],
      ['/realizace/surprisedrinks/', 'Surprise Drinks', 'Web značky s minihrami', 'sd'],
    ] },
    services: { title: 'Služby', all: ['/#reseni', 'Všechny služby'], note: 'Služby vlevo otevřou e-mail s předvyplněnou poptávkou.', cols: [
      { items: [
        [mail('Poptávka: nový e-shop nebo redesign', ['Dobrý den,', '', 'mám zájem o nový e-shop nebo redesign na Shopify.', '', 'Současný web (pokud existuje):', 'Co prodáváme a na jaké trhy:', 'Představa o termínu a rozpočtu:', '']), 'Nový e-shop a redesign', 'Od návrhu po spuštění', 'pa', 'Ukázka: Peace of Alm', 'Šablona přizpůsobená značce, jejím štítkům a balíčkům.'],
        [mail('Poptávka: úpravy šablony a vlastní funkce', ['Dobrý den,', '', 'potřebuji upravit Shopify šablonu nebo doplnit vlastní funkci.', '', 'Odkaz na e-shop:', 'Co má fungovat jinak:', 'Příklad nebo inspirace:', '']), 'Šablona a vlastní funkce', 'Sekce v Liquidu a úpravy', 'bc-data', 'Ukázka: Bohemian Coffee House', 'Údaje o kávě v metafieldech řídí filtry, stupnice i štítky.'],
        [mail('Poptávka: integrace nebo B2B', ['Dobrý den,', '', 'řešíme napojení systémů nebo velkoobchod (B2B) na Shopify.', '', 'Odkaz na e-shop:', 'Jaké systémy propojit (ERP, sklad, účetnictví…):', 'Co má umět B2B část:', '']), 'Integrace a B2B', 'Napojení systémů a velkoobchod', 'fd-b2b', 'Ukázka: Facederma', 'Registrace salonů a oddělená B2B větev s vlastními cenami.'],
        [mail('Poptávka: správa a rozvoj e-shopu', ['Dobrý den,', '', 'hledáme vývojáře na průběžnou správu a rozvoj Shopify e-shopu.', '', 'Odkaz na e-shop:', 'Co je potřeba opravit nebo zlepšit:', 'Odhad rozsahu (hodin měsíčně):', '']), 'Správa a rozvoj', 'Opravy a průběžná vylepšení', 'po-care', 'Ukázka: Posedla', 'Rozvoj e-shopu nejdřív přímo pro značku, později v týmu Appfleece.'],
      ] },
      { items: [
        ['/tvorba-eshopu-na-shopify/', 'Tvorba e-shopu na Shopify', 'Průběh, cena a srovnání s agenturou', 'bc', 'Ukázka: Bohemian Coffee House', 'Nový e-shop, redesign nebo přechod z jiné platformy přímo s vývojářem.'],
        ['/shopify-plus/', 'Shopify Plus', 'Kdy se vyplatí a kolik stojí', 'po-plus', 'Ukázka: Posedla', 'Plus s více trhy, B2B a napojením na ERP.'],
        ['/agentic-commerce/', 'Agentic commerce', 'Prodej přes AI agenty', S + 'tile-agentic-cs.webp', 'Průvodce', 'Které AI kanály mohou prodávat vaše produkty a co připravit.'],
        ['/shopify-poptavka/?zdroj=mega-menu', 'Poptat projekt', 'Krátký formulář', S + 'tile-contact.webp', 'Jakub Hrnčíř', 'Pošlete stručné zadání. Odpovím s otázkami a realistickým dalším krokem.'],
      ] },
    ] },
    guide: { title: 'Blog', all: ['/shopify-pruvodce/', 'Všechny články'], featured: '/shopify-pruvodce/optimalizace-shopify-pro-ai-agenty/', cols: [
      { head: 'Platforma a cena', items: [
        ['/shopify-pruvodce/co-je-shopify/', 'Co je Shopify'],
        ['/shopify-pruvodce/shopify-vs-shoptet/', 'Shopify vs. Shoptet'],
        ['/shopify-pruvodce/shopify-vs-woocommerce/', 'Shopify vs. WooCommerce'],
        ['/shopify-pruvodce/shopify-vs-upgates/', 'Shopify vs. Upgates'],
        ['/shopify-pruvodce/cena-shopify-eshopu/', 'Kolik stojí Shopify e-shop'],
      ] },
      { head: 'Vývoj a provoz', items: [
        ['/shopify-pruvodce/shopify-sablona-a-redesign/', 'Kdy šablona nestačí'],
        ['/shopify-pruvodce/migrace-na-shopify/', 'Migrace na Shopify'],
        ['/shopify-pruvodce/shopify-functions-migrace/', 'Ze Scripts na Functions'],
        ['/shopify-pruvodce/sprava-a-podpora-shopify/', 'Kdo opraví Shopify e-shop'],
        ['/shopify-pruvodce/shopify-zasilkovna-doprava-fakturace/', 'Zásilkovna, dobírka, faktury'],
      ] },
      { head: 'Růst', items: [
        ['/shopify-pruvodce/shopify-plus-cesky-trh/', 'Shopify Plus pro český e-shop'],
        ['/shopify-pruvodce/shopify-plus-b2b-d2c/', 'Shopify B2B'],
        ['/shopify-pruvodce/shopify-markets-expanze/', 'Shopify Markets'],
        ['/shopify-pruvodce/shopify-payments-cesko-slovensko/', 'Platby v ČR a SR'],
        ['/shopify-pruvodce/eet-2-0-shopify/', 'EET 2.0 a Shopify'],
      ] },
      { head: 'Vyhledávání, rychlost a AI', items: [
        ['/shopify-pruvodce/optimalizace-shopify-pro-ai-agenty/', 'Optimalizace pro AI agenty'],
        ['/shopify-pruvodce/shopify-agentic-commerce/', 'Agentic commerce'],
        ['/shopify-pruvodce/shopify-seo/', 'Shopify SEO'],
        ['/shopify-pruvodce/rychlost-shopify-eshopu/', 'Rychlost e-shopu'],
      ] },
    ] },
  };

  const header = document.querySelector('.nav-wrap, .guide-header');
  const nav = header?.querySelector('#primary-navigation, #guide-navigation');
  if (!header || !nav) return;
  const wide = window.matchMedia('(min-width:1024px) and (hover:hover)');
  const keyOf = (a) => {
    if (a.hasAttribute('lang') || a.classList.contains('guide-language-link') || a.classList.contains('mobile-nav-only')) return null;
    const h = a.getAttribute('href') || '';
    if (/#projekty|#case-studies/.test(h)) return 'work';
    if (/#reseni|#shopify-development/.test(h)) return 'services';
    if (/shopify-pruvodce\/?$|shopify-guide\/?$/.test(h)) return 'guide';
    return null;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const here = location.pathname;
  const cur = (href) => (!href.includes('#') && href.split('?')[0] === here ? ' aria-current="page"' : '');
  // keep words like "e-shop" on one line
  const nb = (s) => esc(s).replace(/(\S*-\S+)/g, '<span class="mega-nb">$1</span>');
  // a bare key ('po') is a clip in S with a poster of the same name; a path is a still image
  const isClip = (m) => !m.includes('/');
  const motion = !window.matchMedia('(prefers-reduced-motion:reduce)').matches && !(navigator.connection && navigator.connection.saveData);
  const clip = (k) => `<video data-src="${S}${k}.mp4" data-poster="${S}${k}.webp" width="576" height="360" muted loop playsinline preload="none" disablepictureinpicture disableremoteplayback aria-hidden="true"></video>`;
  const still = (src) => `<img data-src="${src}" alt="" width="640" height="400" decoding="async" />`;
  const thumb = (m, cls = '') => `<span class="mega-thumb${cls}">${isClip(m) ? clip(m) : still(m)}</span>`;
  const preview = (p) => `<div class="mega-preview" aria-hidden="true"><span class="mega-thumb mega-preview-img"><img alt="" width="640" height="400" decoding="async" hidden /><video width="576" height="360" muted loop playsinline preload="none" disablepictureinpicture disableremoteplayback hidden></video></span><p class="mega-preview-meta">${esc(p.meta)}</p><p class="mega-preview-title">${esc(p.title)}</p><p class="mega-preview-text">${esc(p.text)}</p></div>`;
  const wake = (v) => {
    if (v.dataset.poster) { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); }
    if (motion && v.dataset.src) { v.src = v.dataset.src; v.removeAttribute('data-src'); }
    if (motion && v.src) v.play().catch(() => {});
  };

  // Preview content for every link that has one, by href.
  const previews = {};
  DATA.services.cols.forEach((c) => c.items.forEach(([href, t, , img, meta, text]) => { previews[href + '|' + t] = { img, meta, title: t, text }; }));
  Object.entries(A).forEach(([href, [title, topic, desc, time, img]]) => { previews[href] = { img, meta: `${topic} · ${time}`, title, text: desc }; });

  const build = (key, d) => {
    if (key === 'work') {
      const cards = d.cards.map(([href, t, sub, img]) => `<li><a class="mega-card" href="${href}"${cur(href)}>${thumb(img)}<span class="mega-card-text"><span>${nb(t)}</span><small>${esc(sub)}</small></span></a></li>`).join('');
      return `<div class="mega-inner mega-work"><ul class="mega-cards">${cards}</ul><a class="mega-all" href="${d.all[0]}">${d.all[1]} <span aria-hidden="true">→</span></a></div>`;
    }
    const cols = d.cols.map((c) => `<div class="mega-col">${c.head ? `<p class="mega-head">${c.head}</p>` : ''}<ul>${
      c.items.map(([href, t, sub]) => {
        const pk = key === 'services' ? href + '|' + t : href;
        return `<li><a href="${href}" data-preview="${esc(pk)}"${cur(href)}><span>${nb(t)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</a></li>`;
      }).join('')}</ul></div>`).join('');
    const first = key === 'guide' ? previews[d.featured] : previews[d.cols[0].items[0][0] + '|' + d.cols[0].items[0][1]];
    return `<div class="mega-inner mega-split mega-${key}"><div class="mega-cols">${cols}</div>${preview(first)}<a class="mega-all" href="${d.all[0]}">${d.all[1]} <span aria-hidden="true">→</span></a>${d.note ? `<p class="mega-note">${esc(d.note)}</p>` : ''}</div>`;
  };

  const panels = [];
  let openItem = null, timer = 0;
  const setPreview = (panel, pk) => {
    const p = previews[pk];
    const box = panel.querySelector('.mega-preview');
    if (!p || !box || box.dataset.key === pk) return;
    box.dataset.key = pk;
    const img = box.querySelector('img'), video = box.querySelector('video');
    if (isClip(p.img)) {
      video.poster = S + p.img + '.webp';
      if (motion) { video.src = S + p.img + '.mp4'; video.play().catch(() => {}); }
      img.hidden = true; video.hidden = false;
    } else {
      video.pause(); video.removeAttribute('src'); video.load();
      img.src = p.img; video.hidden = true; img.hidden = false;
    }
    box.querySelector('.mega-preview-meta').textContent = p.meta;
    box.querySelector('.mega-preview-title').textContent = p.title;
    box.querySelector('.mega-preview-text').textContent = p.text;
    box.classList.remove('is-swapping'); void box.offsetWidth; box.classList.add('is-swapping');
  };
  const close = (focusToggle) => {
    if (!openItem) return;
    openItem.panel.hidden = true;
    openItem.panel.querySelectorAll('video').forEach((v) => v.pause());
    openItem.toggle.setAttribute('aria-expanded', 'false');
    header.classList.remove('mega-open');
    if (focusToggle) openItem.toggle.focus();
    openItem = null;
  };
  const open = (item) => {
    if (openItem === item) return;
    close(false);
    item.panel.querySelectorAll('img[data-src]').forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
    if (item.reset) setPreview(item.panel, item.reset);
    item.panel.hidden = false;
    item.panel.querySelectorAll('.mega-cards video').forEach(wake);
    const pv = item.panel.querySelector('.mega-preview video');
    if (pv && !pv.hidden && pv.src && motion) pv.play().catch(() => {});
    item.toggle.setAttribute('aria-expanded', 'true');
    header.classList.add('mega-open');
    openItem = item;
  };

  [...nav.querySelectorAll(':scope > a')].forEach((link) => {
    const key = keyOf(link); if (!key) return;
    const d = DATA[key];
    const id = `mega-${key}`;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'mega-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', id);
    toggle.setAttribute('aria-label', (en ? 'Show ' : 'Zobrazit: ') + d.title);
    link.after(toggle);
    link.classList.add('has-mega');

    const panel = document.createElement('div');
    panel.className = 'mega-panel';
    panel.id = id;
    panel.hidden = true;
    panel.innerHTML = build(key, d);
    header.append(panel);
    const item = { key, link, toggle, panel, reset: key === 'guide' ? d.featured : key === 'services' ? d.cols[0].items[0][0] + '|' + d.cols[0].items[0][1] : null };
    panels.push(item);

    toggle.addEventListener('click', () => (openItem === item ? close(false) : open(item)));
    const enter = () => { if (!wide.matches) return; clearTimeout(timer); timer = setTimeout(() => open(item), 120); };
    const leave = () => { if (!wide.matches) return; clearTimeout(timer); timer = setTimeout(() => { if (openItem === item) close(false); }, 220); };
    [link, toggle].forEach((el) => { el.addEventListener('mouseenter', enter); el.addEventListener('mouseleave', leave); });
    panel.addEventListener('mouseenter', () => clearTimeout(timer)); panel.addEventListener('mouseleave', leave);
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) close(false); });
    const follow = (e) => { const a = e.target.closest('a[data-preview]'); if (a) setPreview(panel, a.dataset.preview); };
    panel.addEventListener('pointerover', follow);
    panel.addEventListener('focusin', follow);
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openItem) close(true); });
  document.addEventListener('click', (e) => { if (openItem && !header.contains(e.target)) close(false); });
  header.addEventListener('focusout', (e) => { if (openItem && !header.contains(e.relatedTarget)) close(false); });
  wide.addEventListener('change', () => close(false));
})();
