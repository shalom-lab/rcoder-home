# Fuel economy · 32 road tests
cars <- datasets::mtcars
cars$gearbox <- factor(cars$am, labels =
  c("Automatic", "Manual"))
colors <- c("#167E80", "#EA6D46")

par(mar = c(4.6, 4.4, 4, 1.6), las = 1, bty = "l",
    fg = "#A9BBD2", col.lab = "#263C57",
    col.axis = "#425470")
plot(mpg ~ wt, cars, type = "n",
     xlab = "Weight (1,000 lb)", ylab = "mpg")
grid(col = "#E2EAF5", lty = 1)
abline(lm(mpg ~ wt, cars), col = "#4469AD",
       lwd = 2, lty = 2)
points(cars$wt, cars$mpg, pch = 21,
       col = "white", cex = 1.8,
       bg = colors[cars$gearbox])
legend("topright", levels(cars$gearbox),
       col = colors, text.col = "#263C57",
       pch = 16, bty = "n")
title("Weight and fuel economy", adj = 0,
      col.main = "#142D4C", cex.main = 1.4)
tab <- data.frame(model = rownames(cars),
                  cars[c("gearbox","wt","mpg","hp","cyl","disp")])
write.csv(tab, "cars.csv", row.names = FALSE)
aggregate(mpg ~ gearbox, cars, mean)
