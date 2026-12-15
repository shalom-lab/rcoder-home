# Old Faithful · 272 eruption records
d <- datasets::faithful
group <- factor(d$eruptions >= 3, c(FALSE, TRUE),
                c("Short", "Long"))
breaks <- seq(40, 100, 5)
bins <- cut(d$waiting, breaks, right = FALSE)
counts <- table(group, bins)
stopifnot(sum(counts) == nrow(d))
colors <- c("#167D87", "#3674E8")

par(mar = c(4.5, 4.5, 4, 1.3), las = 1,
    col.axis = "#415875", col.lab = "#243B55")
centers <- barplot(counts, col = colors, border = NA,
                   space = 0.08, axisnames = FALSE,
                   xlab = "Wait to next eruption (minutes)",
                   ylab = "Observations",
                   ylim = c(0, max(colSums(counts)) * 1.12))
axis(1, at = c(centers - .54, max(centers) + .54),
     labels = breaks, tick = FALSE, cex.axis = 0.85)
title("Old Faithful  /  Waiting times", adj = 0,
      col.main = "#152F52", cex.main = 1.4)
legend("topleft", c("Under 3 min", "3 min or more"),
       fill = colors, border = NA, bty = "n")

n <- as.integer(table(group))
avg <- tapply(d$waiting, group, mean)
gap <- unname(diff(avg))

report <- c(
  "# How long until the next eruption?", "",
  sprintf("Yellowstone · %d recorded eruptions", nrow(d)), "",
  "## By eruption duration", "",
  "| Duration | Records | Mean wait |",
  "| :--- | ---: | ---: |",
  sprintf("| Under 3 min | %d | %.1f min |", n[1], avg[1]),
  sprintf("| 3 min or more | %d | %.1f min |", n[2], avg[2]),
  "", "## What the data show", "",
  sprintf("The mean wait after a longer eruption was **%.1f minutes longer**.", gap),
  "", "This sample average cannot predict the next eruption precisely.",
  "", "Source · `datasets::faithful`"
)
writeLines(report, "report.md")
round(avg, 1)
round(gap, 1)
