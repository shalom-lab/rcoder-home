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
  "# 間歇泉下次噴發要等多久？", "",
  sprintf("黃石公園 · %d 次噴發紀錄", nrow(d)), "",
  "## 依本次噴發時長分組", "",
  "| 噴發時長 | 紀錄數 | 平均等待 |",
  "| :--- | ---: | ---: |",
  sprintf("| 不足 3 分鐘 | %d | %.1f 分鐘 |", n[1], avg[1]),
  sprintf("| 至少 3 分鐘 | %d | %.1f 分鐘 |", n[2], avg[2]),
  "", "## 結果解讀", "",
  sprintf("較長的噴發之後，平均等待時間多出 **%.1f 分鐘**。", gap),
  "", "這是樣本中的平均差異，無法精確預測下一次噴發。",
  "", "資料來源 · `datasets::faithful`"
)
writeLines(report, "report.md")
round(avg, 1)
round(gap, 1)
