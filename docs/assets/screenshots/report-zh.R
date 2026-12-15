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
  "# 间歇泉的下次喷发要等多久？", "",
  sprintf("黄石公园 · %d 次喷发记录", nrow(d)), "",
  "## 按本次喷发时长分组", "",
  "| 喷发时长 | 记录数 | 平均等待 |",
  "| :--- | ---: | ---: |",
  sprintf("| 不足 3 分钟 | %d | %.1f 分钟 |", n[1], avg[1]),
  sprintf("| 至少 3 分钟 | %d | %.1f 分钟 |", n[2], avg[2]),
  "", "## 结果解读", "",
  sprintf("较长的喷发之后，平均等待时间多出 **%.1f 分钟**。", gap),
  "", "这是样本中的平均差异，不能精确预测下一次喷发。",
  "", "数据来源 · `datasets::faithful`"
)
writeLines(report, "report.md")
round(avg, 1)
round(gap, 1)
