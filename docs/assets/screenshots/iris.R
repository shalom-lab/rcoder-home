# Flower measurements · Iris data
d <- datasets::iris
species <- levels(d$Species)
colors <- c("#087F78", "#285CE6", "#EE7144")

# Compare all 150 flowers
par(mar = c(4.5, 4.6, 3.8, 1.5), las = 1,
    fg = "#B7C6D8", col.axis = "#425470",
    col.lab = "#263C57", bty = "l")
plot(Petal.Width ~ Petal.Length, d, type = "n",
     xlab = "Petal length (cm)",
     ylab = "Petal width (cm)")
grid(col = "#E3EBF3", lty = 1)
points(d$Petal.Length, d$Petal.Width,
       pch = 21, cex = 1.55, col = "white",
       bg = colors[d$Species])
title("Petal shape by species", adj = 0,
      col.main = "#142D4C", cex.main = 1.45)
legend("topleft", species, pch = 16,
       col = colors, text.col = "#263C57",
       bty = "n", inset = 0.03)

aggregate(cbind(Petal.Length, Petal.Width) ~
            Species, d, mean)
