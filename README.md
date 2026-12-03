# Chemical Project · پروژهٔ شیمی

A Persian/English chemical safety workbench. Open `index.html` or serve this directory as a static site. The UI defaults to Persian, accepts Persian and Arabic digits in percentages, and bundles Vazirmatn under the [Open Font License](assets/OFL.txt).

## Sources and coverage

- **Chemical search** uses the [PubChem PUG REST API](https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest) by common Persian or English name, CAS number or CID. A checksum validates CAS input. When PubChem returns multiple matches, compare their identities against the supplier SDS. Queries are sent to PubChem. Mixture percentages and entered classifications stay in the browser.
- **SDS reference** follows the 16 headings in [REACH Annex II](https://eur-lex.europa.eu/eli/reg/2020/878/oj). Section 8 separates TWA, STEL, ceiling and excursion records, preserving source and skin notation. A link to the Iranian Ministry of Health reference is available as a hosted copy. Attach the exact product, supplier, grade or product ID, revision and SDS link to its individual ingredient row. Removing or replacing that ingredient clears its attachment. Add a separate grade to represent another product with the same chemical identity.
- **Mixture screening** evaluates the generic skin and eye additivity rules in [EU CLP Annex I](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A02008R1272-20260701). It includes entered contributions under 1% and reports skin corrosion at Category 1 level. It withholds generic results for known or declared specific limits, extreme pH, relevant acid/alkali reserve, unsupported phases and inapplicable generic rules. The built-in, versioned Annex VI subset includes potassium and sodium hydroxide. Verify the applicable SDS and regulation for every product. The example uses hypothetical inputs for teaching.
- **Documented mixture hazards** records source findings about route-specific acute toxicity, sensitization and skin uptake, target organs, chronic effects, and physical hazards with a source and date. The tool reproduces those findings as entered.
- **Workplace exposure** compares a personal breathing-zone measurement with a documented OEL on the same measurement basis. Record the work task, route, time, controls and method. The coexposure calculation uses strict [OSHA 1910.1000(d)(2)](https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.1000) prerequisites, including supporting evidence for additive effects. Use non-personal worker and shift identifiers.
- **Pairwise compatibility** records the working scenario and links evidence and Section 10 references. Findings distinguish reaction hazards, physical properties, conflicting identity and missing evidence. Pair evidence has limited applicability to additional ingredients and actual workplace conditions.
- **Safety records** store one dated snapshot with original results, the rules version, product SDS revisions and references. Restoring it does not rerun calculations. Older saves without a snapshot can be restored as drafts. The browser also supports text download.

## Validation

Run `node --test tests/*.test.*`. Regression cases cover the Annex VI potassium hydroxide finding, applicable and inapplicable generic screening, OEL parsing, and valid and invalid measurement comparisons. For a research validation study, freeze the inputs, source editions and rule version, use two independent reviewers to establish reference outcomes, and report severe hazard undercalls and abstentions separately. Include cases with incomplete evidence, unknown identifiers, incompatible units and other unsupported inputs.

## GitHub Pages

Host from the root of the default branch in **Settings → Pages → Deploy from a branch**. The site uses relative assets and needs no build step or API key.
