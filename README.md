# Patince 3D

Interactive, walkable 3D model of the Romanesque church of St Wendelin in Patince (Hungarian: Pat), Komárno district, Slovakia. It is a small church, about 10 metres long, and carved Roman stones lie in its foundations.

**Open it: <https://bladeszasza.github.io/patince-3d/>**

- Five periods: around 1150, the roofless ruin around 1600, the Baroque church of 1776, the yellow church of 2015, and today
- Guided tour with 12 stops, a walk inside and outside, time of day with the sun path of about 21 April, and a building sequence
- Lift the roof, cut the church open, or look under the floor at the excavated layers
- "What is the evidence?" colours the model: still standing, uncovered in 2021–2023, reconstruction
- Unproven earlier buildings appear only as transparent shapes
- Own ground plan, timeline, quiz and source list
- Seven languages: Hungarian, Slovak, English, German, Spanish, Dutch, Italian (`?lang=hu|sk|en|de|es|nl|it`)

This is not an official publication.

## Is it one of the oldest churches in the EU?

Nothing published so far supports that. The specialist description on [apsida.sk](https://apsida.sk/c/14207/patince) dates the church to the first half of the 12th century. Slovakia has older churches: a beam in the church of St Margaret in Kopčany was radiocarbon dated to 774–884. Trier in Germany has standing church walls from about 340.

The idea probably comes from press interviews. The restorer thinks an early Christian house of prayer stood here before the church. The archaeologist says nothing certain can be claimed until excavation proves it. We found no scholarly publication of the excavation.

What does hold: it is one of the oldest Romanesque churches still standing in southern Slovakia. That is our conclusion from the 12th-century date; we found no comparative study. According to [Napunk](https://napunk.dennikn.sk/hu/3578693/atlagos-falusi-templomnak-hittek-de-amit-a-falak-alatt-talaltak-attol-a-regeszek-alla-is-leesett-ez-a-felfedezes-ujrairhatja-pat-es-az-egesz-regio-tortenetet/), only five church buildings in Slovakia reuse Roman architectural elements, and this one is the best preserved.

## Evidence and reconstruction

| Seen or excavated | Known from written sources | Our reconstruction |
| --- | --- | --- |
| Squared-stone walls, semicircular apse, three slit windows, walled-up south door, wall niche | First mention of the village in 1260 or 1268 | Wall height in 1150, first roof, altar, painting, furniture |
| Roman carved stones and gravestones in the foundations | Abandoned in the 16th century, repaired in the 1720s, rebuilt in 1776 | Vault and parapet of the stone gallery |
| Eight-sided pillar base of the stone gallery, lower medieval floor | South porch and wooden gallery | Exact place and shape of the finds, and the pictures on the Roman stones |
| Burnt layer with human bones, prehistoric sherds | Flood of 1965, concrete repairs of 2002–2004 | Bell frame, houses, trees, animals and all people |

No measured plan has been published, as far as we could find. The dimensions were estimated from the building outline in OpenStreetMap, aerial images and photographs, with an error of about 0.1–0.5 m. The church should be measured on site before anyone relies on them.

The full research notes, with a source and a confidence level for every statement, are in [docs/kutatas.md](docs/kutatas.md) (in Hungarian).

## Main sources

- [apsida.sk: Patince](https://apsida.sk/c/14207/patince) and [its report on the 2023 finds](https://apsida.sk/c/1922/unikatne-objavy-pri-vyskume-kostolika-v-patinciach)
- [Geological survey ŠGÚDŠ, D. Pivko: the stones of the church](https://app.geology.sk/dekam/info/0EDA01C1-9384-49F8-80EB-B3893DF84915/1)
- [Napunk, 2023](https://napunk.dennikn.sk/hu/3578693/atlagos-falusi-templomnak-hittek-de-amit-a-falak-alatt-talaltak-attol-a-regeszek-alla-is-leesett-ez-a-felfedezes-ujrairhatja-pat-es-az-egesz-regio-tortenetet/), [Denník N, 2024](https://dennikn.sk/4269665/rekonstrukciu-jednej-z-najstarsich-sakralnych-pamiatok-na-slovensku-prerusili-dotacia-z-ministerstva-kultury-uz-asi-nebude/), [Pravda, 2024](https://zurnal.pravda.sk/neznama-historia/clanok/704665-rimske-nalezy-v-patinciach-mozu-byt-objavom-roka/), [STVR, 2023](https://spravy.stvr.sk/2023/10/kamenny-kostolik-pri-komarne-moze-byt-objavom-roka-archeologovia-v-nom-nasli-mnozstvo-vzacnych-nalezov/)
- [Municipality of Patince: history](https://www.obecpatince.sk/obec-2/historia-1/), [Pamiatky na Slovensku](https://www.pamiatkynaslovensku.sk/patince-kostol-sv-vendelina)
- [Comenius University on Kopčany](https://fmph.uniba.sk/en/news-detail/back_to_page/fakulta-matematiky-fyziky-a-informatiky-uk/article/kostol-v-kopcanoch-patri-medzi-najstrarsie-v-strednej-europe/), [UNESCO: Trier](https://whc.unesco.org/en/list/367)

The site contains no photographs, plans or drawings from these sources. All textures and pictures are generated in code.

## Position

The model uses metres: 1 unit is 1 m, Y points up, and the origin is the centre of the nave at 47.739068° N, 18.297154° E. The axis of the church (model +X) points to about 72° true (±3°), so the model's −Z axis points to 342°, not exactly north. `js/site.js` holds these values, so the model can later be placed on site in AR.

## Run locally

    node tools/serve.mjs

Then open <http://localhost:5181>. There is no build step. `node tools/check-lang.mjs` checks that all seven languages have the same texts.

## Data and licences

- Map data in `js/osm.js` (houses, roads, water): © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The file is a derived database under the same licence.
- [Three.js](https://threejs.org) 0.187.0: MIT, loaded from jsDelivr
- [Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant) and [Alegreya Sans](https://github.com/huertatipografica/Alegreya-Sans): SIL Open Font License 1.1, loaded from jsDelivr

Sister site: [Kelemantia 3D](https://bladeszasza.github.io/kelemantia-3d/), the Roman fort at Iža.
