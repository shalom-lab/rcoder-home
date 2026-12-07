# Place case-sales.csv beside this script and run from that directory.
orders <- read.csv("case-sales.csv")
orders$date <- as.Date(orders$date, format = "%Y-%m-%d")
stopifnot(!anyNA(orders$date), is.numeric(orders$amount),
          all(is.finite(orders$amount)), !anyDuplicated(orders$order_id))

orders$month <- format(orders$date, "%Y-%m")
monthly <- aggregate(amount ~ month, data = orders, FUN = sum)
monthly <- monthly[order(monthly$month), ]
names(monthly)[2] <- "sales"

dir.create("output", showWarnings = FALSE)
write.csv(monthly, "output/case-sales-summary.csv", row.names = FALSE)
png("output/case-sales.png", width = 1000, height = 600, res = 120)
x <- seq_len(nrow(monthly))
plot(x, monthly$sales, type = "b", pch = 19, lwd = 2, col = "#005C99",
     xaxt = "n", xlab = "Month", ylab = "Sales (demo currency units)",
     ylim = c(0, max(monthly$sales) * 1.1))
axis(1, at = x, labels = substring(monthly$month, 6))
dev.off()
