# Chemical Project · پروژهٔ شیمی

A Persian/English chemical safety workbench. Open `index.html` or serve this directory as a static site. The UI defaults to Persian, accepts Persian and Arabic digits in percentages, and bundles Vazirmatn under the [Open Font License](assets/OFL.txt).

## Sources and coverage

- **Chemical search** uses the [PubChem PUG REST API](https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest) by common Persian or English name, CAS number or CID. A checksum validates CAS input. When PubChem returns multiple matches, compare their identities against the supplier SDS. Queries are sent to PubChem. Mixture percentages and entered classifications stay in the browser.
- **SDS reference** follows the 16 headings in [REACH Annex II](https://eur-lex.europa.eu/eli/reg/2020/878/oj). The viewer groups annotations from [PUG View](https://pubchem.ncbi.nlm.nih.gov/docs/pug-view) by source. Section 8 separates occupational exposure limits, workplace protection and emergency information. Save the exact SDS link and revision, product name, supplier and grade or product ID in the browser. References retain their original language, with Persian translations for selected GHS statements.
- **Mixture screening** applies the generic additivity tables in [EU CLP Annex I](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A02008R1272-20260701) to skin and eye endpoints. It includes entered contributions under 1% and reports skin corrosion at Category 1 level. Review specific concentration limits for every ingredient. The generic calculation stops when a specific limit is declared or detected in the curated list, which covers selected Annex VI entries. Check the exact SDS for extreme pH, non-additive effects, test data and applicable bridging data before confirming. Changing the formulation invalidates confirmation. The report lists endpoints outside its scope.
- **Pairwise compatibility** compares every selected pair against curated evidence. Incompatibility, reaction hazard, miscibility and solubility are reported separately with source links. Pairs without a reviewed result remain undetermined and link to both Section 10 references. Consider the exact product, concentration, temperature and interactions with additional ingredients.
- **Safety records** can be saved and restored in the same browser or downloaded as a dated text file with the composition, findings and sources. The browser holds one saved report at a time.

## GitHub Pages

Host from the root of the default branch in **Settings → Pages → Deploy from a branch**. The site uses relative assets and needs no build step or API key.
