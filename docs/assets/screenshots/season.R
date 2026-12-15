# Air travel · 1949–1960
passengers <- datasets::AirPassengers
months <- matrix(passengers, nrow = 12)
ink <- colorRampPalette(c("#AED7EC",
  "#2B70D2", "#0D3B82"))(12)
ink[12] <- "#F26639"

par(mar = c(3.6, 5, 4, 1.8), bty = "n", las = 1,
    col.axis = "#4D6180", col.lab = "#263C57")
matplot(months, type = "n", xaxt = "n",
        xlab = "", ylab = "Passengers (thousands)")
axis(1, at = 1:12, labels = month.abb, tick = FALSE)
abline(h = seq(100, 600, 100), col = "#DFE8F2")
matlines(months, lty = 1, lwd = 2.6, col = ink)
points(months[,12], pch = 16, col = ink[12])
title("A summer peak, year after year", adj = 0,
      col.main = "#142D4C", cex.main = 1.35)
legend("topleft", c("1949", "1959", "1960"),
       col = ink[c(1,11,12)], lwd = 3, bty = "n")

peak <- which.max(passengers)
paste(month.name[cycle(passengers)[peak]],
      floor(time(passengers)[peak]),
      format(max(passengers) * 1000, big.mark = ","))
