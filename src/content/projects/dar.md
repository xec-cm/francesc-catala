---
title: "dar"
description: "I created and maintain dar to make it easier to compare differential abundance methods. Version 2.0 keeps each method’s estimates and effect scale visible. You can apply an optional consensus rule for each contrast and direction, then share the workflow as a reusable recipe."
short_description: "Compare differential abundance methods on the same samples. Inspect individual estimates and optionally summarise agreement."
image: "/images/projects/dar.svg"
technologies: [R, Bioconductor, Microbiome]
status:
  label: "Bioconductor · 2.0.0"
  url: "https://bioconductor.org/packages/release/bioc/html/dar.html"
github: "https://github.com/MicrobialGenomics-IrsicaixaOrg/dar"
demo: "https://microbialgenomics-irsicaixaorg.github.io/dar/"
citation: "10.18129/B9.bioc.dar"
order: 1
---

Compare MaAsLin 3 and ALDEx2 on the same example data. Check the effect scale before comparing estimates.

```r
library(dar)
data("metaHIV_phy")
rec <- recipe(metaHIV_phy) |>
  add_model(~ RiskGroup2, targets = "RiskGroup2",
            tax_level = "Species") |>
  step_subset_taxa(tax_level = "Kingdom",
                   taxa = c("Bacteria", "Archaea")) |>
  step_filter_taxa(.f = "function(x) sum(x > 0) >= (0.03 * length(x))") |>
  step_maaslin() |>
  step_aldex2()
tidy_results(prep(rec, parallel = FALSE)) |>
  dplyr::select(taxa_id, method, effect_size, effect_metric, adj_p_value)
```
