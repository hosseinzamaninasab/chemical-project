# Chemical Project · پروژهٔ شیمی

A Persian/English chemical safety workbench. Open `index.html` or serve this directory as a static site. The UI defaults to Persian, accepts Persian and Arabic digits in percentages, and bundles Vazirmatn under the [Open Font License](assets/OFL.txt).

## Sources and coverage

- **Chemical search** uses the [PubChem PUG REST API](https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest) by English name, CAS number or CID. Common chemicals have Persian aliases. PubChem search and live data require internet access. Search sends the query to PubChem. Mixture percentages and entered classifications stay in the browser.
- **SDS reference** follows the 16 headings in [REACH Annex II](https://eur-lex.europa.eu/eli/reg/2020/878/oj). It pulls available annotations through [PUG View](https://pubchem.ncbi.nlm.nih.gov/docs/pug-view), groups them by source and links to the original PubChem record, LCSS page and supplier document where a supplier link is available. Selected GHS statements have Persian translations. Source excerpts retain their original wording and language. PubChem compound data does not replace a product- and jurisdiction-specific SDS.
- **Mixture screening** applies the generic additivity tables in [EU CLP Annex I](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A02008R1272-20260701) for skin and eye endpoints, using user-verified classifications and weight percentages. It conservatively includes entered contributions under 1%. It reports skin corrosion at Category 1 level and does not generate a regulatory label. Verify specific concentration limits, extreme pH, non-additive effects, available bridging information and mixture test data before applying generic additivity.
- **Pairwise compatibility** compares every selected pair. Curated conclusions link to a source and distinguish documented incompatibility from limited evidence, such as solubility. Other pairs are marked insufficient evidence and link to both Section 10 references. NOAA CAMEO is linked as an independent reactivity resource. Pair screening is not a guarantee for any concentration, grade, temperature or combination involving additional ingredients.

## GitHub Pages

Host from the root of the default branch in **Settings → Pages → Deploy from a branch**. The site uses relative assets and needs no build step or API key.
