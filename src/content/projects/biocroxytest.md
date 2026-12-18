---
title: "biocroxytest"
description: "I created and maintain biocroxytest so package authors can keep tests next to their R functions. A roxygen2 extension writes slow checks to a separate test suite that developers can run on their own schedule."
short_description: "Keep slow R tests alongside the functions they check and run them separately from routine package checks."
image: "/images/projects/biocroxytest.svg"
technologies: [R, Bioconductor, roxygen2]
status:
  label: "Bioconductor"
  url: "https://bioconductor.org/packages/release/bioc/html/biocroxytest.html"
github: "https://github.com/xec-cm/biocroxytest"
demo: "https://xec-cm.github.io/biocroxytest/"
citation: "10.18129/B9.bioc.biocroxytest"
order: 3
---

Once the package is configured, mark the longer test with `@longtests`. Run `roxygen2::roxygenise()` to generate both suites.

```r
#' Increment an integer vector
#' @param x An integer vector.
#' @return An integer vector.
#' @export
#' @tests
#' expect_identical(increment(2L), 3L)
#' @longtests
#' x <- seq_len(10000L)
#' expect_identical(increment(x), x + 1L)
increment <- function(x) x + 1L
```

Run the longer suite with `R CMD check --test-dir=longtests` on the built source package.
