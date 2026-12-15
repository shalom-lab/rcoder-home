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
  "# 다음 분출까지 얼마나 걸릴까?", "",
  sprintf("옐로스톤 · 분출 기록 %d건", nrow(d)), "",
  "## 분출 지속 시간별 비교", "",
  "| 지속 시간 | 건수 | 평균 대기 시간 |",
  "| :--- | ---: | ---: |",
  sprintf("| 3분 미만 | %d | %.1f분 |", n[1], avg[1]),
  sprintf("| 3분 이상 | %d | %.1f분 |", n[2], avg[2]),
  "", "## 결과", "",
  sprintf("분출이 길었던 그룹은 다음 분출까지 평균 **%.1f분** 더 기다렸습니다.", gap),
  "", "평균값만으로 다음 분출 시각을 정확히 예측할 수는 없습니다.",
  "", "출처 · `datasets::faithful`"
)
writeLines(report, "report.md")
round(avg, 1)
round(gap, 1)
