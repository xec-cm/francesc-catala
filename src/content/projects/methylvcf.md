---
title: "methylVCF"
description: "I built methylVCF to distinguish a measured methylation fraction of zero from a site with no informative reads. The R package queries DNA methylation by genomic region in Illumina DRAGEN 5-Base VCF and gVCF files and Rastair VCF files. It retains read depth and, when available, allele and haplotype information. Researchers can inspect individual sites or compare reference methylation across samples."
short_description: "An R package for querying DNA methylation by region in VCF and gVCF files. It distinguishes zero methylation from a lack of informative reads."
image: "/images/projects/methylvcf.png"
technologies:
  - "R"
  - "Bioconductor"
  - "Epigenomics"
status:
  label: "Pre-accepted for Bioconductor"
  url: "https://github.com/Bioconductor/BiocContributions/issues/284#issuecomment-7660360219"
github: "https://github.com/xec-cm/methylVCF/"
demo: "https://xec-cm.github.io/methylVCF/"
order: 2
---

Read two sites from the bundled example and inspect their methylation measurements and read depth.

```r
library(methylVCF)
vcf <- system.file("extdata", "dragen-multisample.g.vcf",
                   package = "methylVCF")
site <- GenomicRanges::GRanges("chr21:13204474-13204475")
read_methyl_vcf(vcf, site)
```
